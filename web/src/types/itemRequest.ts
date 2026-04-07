import { Headquarters } from "./headquarters";
import { Item } from "./item";
import { Volunteer } from "./volunteer";

export type ItemRequest = {
  id: number;
  requesterVolunteerFK: number;
  sourceHeadquarterFK: number;
  itemFK: number;
  quantity: number;
  requestDate: string;
  isReady: boolean;
  createdAt: string;
  updatedAt: string;
  requesterVolunteer?: Volunteer;
  sourceHeadquarter?: Headquarters;
  item?: Item;
};
