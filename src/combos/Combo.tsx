import React from "react";
import { Card, ListGroup, ListGroupItem } from "react-bootstrap";
import { Combo as ComboProps } from "../data/core/combo";

export type ComboRenderProps = ComboProps;

const Combo: React.FC<ComboRenderProps> = ({
  name,
  recipes,
  id,
}: ComboRenderProps) => (
  <Card border="secondary" as="article" aria-label={name}>
    <Card.Header>{name}</Card.Header>
    <ListGroup variant="flush">
      <ListGroupItem>Additional Details</ListGroupItem>
      <ListGroupItem>
        Metadata
        <ul className="mb-0">
          <li>id: {id}</li>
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
