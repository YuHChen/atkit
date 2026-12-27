import React from "react";
import { Stack } from "react-bootstrap";
import { Combo as ComboProps } from "../data/core/combo";
import Loading from "../data/Loading";
import Wip from "../Wip";
import Combo from "./Combo";

export interface CombosProps {
  combos?: ComboProps[];
}

const Combos: React.FC<CombosProps> = ({ combos }: CombosProps) => {
  return (
    <React.Fragment>
      <Wip pageName="combos page" />
      <Loading loading={null === combos || undefined === combos}>
        <Stack gap={3}>
          {combos && combos.map((combo) => <Combo key={combo.id} {...combo} />)}
        </Stack>
      </Loading>
    </React.Fragment>
  );
};

export default Combos;
