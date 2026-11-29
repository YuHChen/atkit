import React from "react";
import { Card, ListGroup, ListGroupItem } from "react-bootstrap";
import { Combo as ComboProps } from "../data/hooks";

export type ComboRenderProps = ComboProps;

const Combo: React.FC<ComboRenderProps> = ({name, id}: ComboRenderProps) => (
  <Card border="secondary" as="article" aria-label={name}>
    <Card.Header>{name}</Card.Header>
    <ListGroup variant="flush">
      <ListGroupItem>
        Additional Details
      </ListGroupItem>
      <ListGroupItem>
        Metadata
        <ul className="mb-0">
          <li>id: {id}</li>
        </ul>
      </ListGroupItem>
      <ListGroupItem>
        Recipes
      </ListGroupItem>
    </ListGroup>
  </Card>
);

export default Combo;
