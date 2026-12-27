import React from "react";
import { Card, ListGroup, ListGroupItem } from "react-bootstrap";
import { Combo as ComboProps } from "../data/core/combo";

export type ComboRenderProps = ComboProps;

const Combo: React.FC<ComboRenderProps> = ({
  // primary props (combo face)
  name,
  traits,

  skills,

  // combo specific primary props (combo face)
  // N/A

  // secondary props (additional details)
  type,
  show,

  // combo specific secondary props (additional details)
  recipes,

  // meta props
  id,
  set,

  // combo specific meta props
  // N/A
}: ComboRenderProps) => (
  <Card border="secondary" as="article" aria-label={name}>
    <Card.Header>{name}</Card.Header>
    <ListGroup variant="flush">
      <ListGroupItem>
        Face
        <ul className="mb-0">
          {traits && <li>traits: {traits?.join(", ")}</li>}

          {skills &&
            skills.map((skill) => (
              <li key={`${id}-${skill.name}`}>
                {skill.name}: {skill.linkedSkill} {skill.value}{" "}
                {skill.modifier && `(${skill.modifier})`}
              </li>
            ))}
        </ul>
      </ListGroupItem>
      <ListGroupItem>
        Additional Details
        <ul className="mb-0">
          <li>type: {type}</li>
          <li>show: {show}</li>
        </ul>
      </ListGroupItem>
      <ListGroupItem>
        Metadata
        <ul className="mb-0">
          <li>id: {id}</li>
          <li>
            set: {set.id} | {set.desc}
          </li>
        </ul>
      </ListGroupItem>
      <ListGroupItem>
        Recipes
        <ul className="mb-0">
          {recipes &&
            recipes.map((recipe, idx) => (
              <li key={`recipe-${id}-${idx}`}>
                {recipe.character.name} + {recipe.object.name}
              </li>
            ))}
        </ul>
      </ListGroupItem>
    </ListGroup>
  </Card>
);

export default Combo;
