import React from "react";
import { Stack } from "react-bootstrap";
import { CardsIndex } from "../data/core/card";
import Loading from "../data/Loading";
import Wip from "../Wip";
import Card from "./Card";

export interface CardsProps {
  cards?: CardsIndex;
}

const Cards: React.FC<CardsProps> = ({ cards }: CardsProps) => {
  return (
    <React.Fragment>
      <Wip pageName="cards page" />
      <Loading loading={null === cards || undefined === cards}>
        <Stack gap={3}>
          {cards &&
            Array.from(cards.values(), (card) => (
              <Card key={card.id} {...card} />
            ))}
        </Stack>
      </Loading>
    </React.Fragment>
  );
};

export default Cards;
