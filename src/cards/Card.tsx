import React from "react";
import { Card, ListGroup, ListGroupItem } from "react-bootstrap";
import { Card as CardProps } from "../data/core/card";

export type CardRenderProps = CardProps;

const AtCard: React.FC<CardRenderProps> = ({
  // primary props (card face)
  name,
  rarity,
  traits,

  attack,
  health,

  skills,

  // secondary props (additional details)
  type,
  show,

  // meta props
  id,
  set,

  character,

  comboId,

  commander,
  defenseId,

  linkedId,
  hidden,
}: CardRenderProps) => (
  <Card border="secondary" as="article" aria-label={name}>
    <Card.Header>{name}</Card.Header>
    <ListGroup variant="flush">
      <ListGroupItem>
        Face
        <ul className="mb-0">
          <li>rarity: {rarity}</li>
          {traits && <li>traits: {traits?.join(", ")}</li>}

          {attack && <li>attack: {attack}</li>}
          {health && <li>health: {health}</li>}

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

          {character && <li>character: {character}</li>}

          {comboId && <li>combo id: {comboId}</li>}

          {commander && <li>commander: {commander}</li>}
          {defenseId && <li>defense id: {defenseId}</li>}

          {linkedId && <li>linked id: {linkedId}</li>}
          {hidden && <li>hidden: {hidden}</li>}
        </ul>
      </ListGroupItem>
    </ListGroup>
  </Card>
);

export default AtCard;
