import React, { useEffect, useState } from "react";
import { CachedRawAnimationThrowdown } from "../data/api";
import { RawAnimationThrowdownApi, ApiResult } from "../data/api/types";
import { getDefinedKeys, handleJson, processJson } from "../data/jsonUtils";
import { Json } from "../data/types";
import DataDumper from "./DataDumper";

const dataHookFactory =
  (
    apiName: keyof RawAnimationThrowdownApi,
    transform: (r: ApiResult) => ApiResult = (r) => r,
  ) =>
  (
    animationThrowdownApi: RawAnimationThrowdownApi = CachedRawAnimationThrowdown,
  ) => {
    const [data, setData] = useState<ApiResult>(undefined);

    useEffect(() => {
      if (!data) {
        animationThrowdownApi[apiName]
          .call(animationThrowdownApi)
          .then(transform)
          .then(setData)
          .catch(console.log);
      }
    }, [animationThrowdownApi, data]);

    return data;
  };

const truncate = (length: number) => (data: ApiResult) =>
  processJson<Json, Json, Json, Json>(data ?? {}, {
    array: (array) => array.toSpliced(0, array.length - length),
    object: (obj) => {
      const keys = Object.keys(obj);
      const keysSubset = keys.toSpliced(0, keys.length - length);
      const truncatedData: Json = {};
      for (const key of keysSubset) {
        truncatedData[key] = obj[key];
      }
      return truncatedData;
    },
  });

const EXCLUDED_FIELDS = [
  "attack",
  "asset_bundle",
  "character_bust_asset_bundle",
  "combo_card_id",
  "defense_card_id",
  "desc",
  "fight_pose_asset",
  "fight_pose_asset_flipped",
  "health",
  "id",
  "item_bundle_id",
  "item_desc",
  "item_name",
  "item_prefab",
  "item_prefab_large",
  "linked_card_id",
  "name",
  "picture",
  "power",
  "release_time",
];
const useUniqueCardsData = dataHookFactory("fetchCardsData", (data) =>
  processJson(data ?? {}, {
    object: (dataObj) => {
      const uniqueKeys = new Set<string>();
      const uniqueData: Record<string, Set<Json>> = {};

      console.debug("getting unique data");
      for (const datum of Object.values(dataObj)) {
        handleJson(datum, {
          object: (datumObj) => {
            for (const key of Object.keys(datumObj)) {
              uniqueKeys.add(key);
              if (!EXCLUDED_FIELDS.includes(key)) {
                switch (key) {
                  case "skill": {
                    const skills = uniqueData[key] ?? new Set();
                    handleJson(datumObj[key], {
                      array: (skillsArray) => {
                        for (const skill of skillsArray) {
                          handleJson(skill, {
                            object: (skillObj) => skills.add(skillObj.id),
                          });
                        }
                      },
                    });
                    uniqueData[key] = skills;
                    break;
                  }
                  case "trait": {
                    const traits = uniqueData[key] ?? new Set();
                    handleJson(datumObj[key], {
                      array: (traitsArray) => {
                        for (const trait of traitsArray) {
                          traits.add(trait);
                        }
                      },
                    });
                    uniqueData[key] = traits;
                    break;
                  }
                  case "upgrade": {
                    const upgradeKeys = uniqueData["upgradeKeys"] ?? new Set();
                    const upgradeSkills =
                      uniqueData["upgradeSkills"] ?? new Set();
                    handleJson(datumObj[key], {
                      array: (upgradesArray) => {
                        for (const upgrade of upgradesArray) {
                          handleJson(upgrade, {
                            object: (upgradeObj) => {
                              for (const upgradeKey of Object.keys(
                                upgradeObj,
                              )) {
                                upgradeKeys.add(upgradeKey);
                              }
                              handleJson(upgradeObj.skill, {
                                array: (upgradeSkillsArray) => {
                                  for (const upgradeSkill of upgradeSkillsArray) {
                                    handleJson(upgradeSkill, {
                                      object: (upgradeSkillObj) =>
                                        upgradeSkills.add(upgradeSkillObj.id),
                                    });
                                  }
                                },
                              });
                            },
                          });
                        }
                      },
                    });
                    uniqueData["upgradeKeys"] = upgradeKeys;
                    uniqueData["upgradeSkills"] = upgradeSkills;
                    break;
                  }
                  default:
                    uniqueData[key] = (uniqueData[key] ?? new Set()).add(
                      datumObj[key],
                    );
                }
              }
            }
          },
        });
      }

      console.debug("transforming unique data");
      const result: Record<string, Json[]> = {};
      for (const [k, v] of Object.entries(uniqueData)) {
        result[k] = [...v];
      }
      return {
        uniqueKeys: Array.from(uniqueKeys),
        ...result,
      };
    },
  }),
);

class Schema {
  private keyCount: number = 0;
  private instances: number = 0;
  private nestedSchema: Map<string, Schema> = new Map();

  public increment(): this {
    this.keyCount++;
    return this;
  }

  public extract(data: Json): this {
    handleJson(data, {
      array: (array) => {
        this.instances += array.length;
        const arraySchema =
          this.nestedSchema.get("arrayElement") ?? new Schema();
        for (const e of array) {
          arraySchema.extract(e);
        }
        this.nestedSchema.set("arrayElement", arraySchema);
      },
      object: (obj) => {
        for (const key of getDefinedKeys(obj)) {
          const keySchema = this.nestedSchema.get(key) ?? new Schema();
          this.nestedSchema.set(key, keySchema.increment().extract(obj[key]));
        }
      },
    });
    return this;
  }

  public asRecord(): Record<string, Json> {
    const nestedSchema: Record<string, Json> = {};
    for (const [key, schema] of this.nestedSchema.entries()) {
      if (key === "arrayElement") {
        return {
          ...schema.asRecord(),
          keyCount: this.keyCount,
          instances: this.instances,
        };
      } else {
        nestedSchema[key] = schema.asRecord();
      }
    }

    return {
      keyCount: this.keyCount,
      instances: this.instances,
      ...nestedSchema,
    };
  }
}
const useCardsSchemaTree = dataHookFactory("fetchCardsData", (data) =>
  processJson(data ?? {}, {
    object: (obj) => {
      console.debug("building cards schema");
      return new Schema().extract(Object.values(obj)).asRecord();
    },
  }),
);

const useCardsData = (length?: number) =>
  dataHookFactory("fetchCardsData", (data) => {
    const truncatedData = length ? truncate(length)(data) : (data ?? {});
    return processJson(truncatedData, {
      object: (obj) => Object.values(obj),
    });
  });

export const CardsDataDumper: React.FC = () => (
  <React.Fragment>
    <DataDumper data={useUniqueCardsData()} title="unique data" />
    <DataDumper data={useCardsSchemaTree()} title="cards schema tree" />
    {/* <DataDumper data={useCardsData()()} /> */}
    <DataDumper data={useCardsData(5)()} viewJson={true} />
  </React.Fragment>
);

const useCombosSummary = dataHookFactory("fetchCombosData", (data) =>
  processJson(data ?? {}, {
    array: (array) => ({
      arrayLength: array.length,
    }),
    object: (obj) => ({
      entriesCount: Object.entries(obj).length,
    }),
  }),
);

const useCombosData = (length?: number) =>
  dataHookFactory(
    "fetchCombosData",
    length ? truncate(length) : (data) => data,
  );

export const CombosDataDumper: React.FC = () => (
  <React.Fragment>
    <DataDumper data={useCombosSummary()} title="combos summary" />
    {/* <DataDumper data={useCombosData()()} /> */}
    <DataDumper data={useCombosData(100)()} viewJson={true} />
  </React.Fragment>
);
