import { firendsHandlers } from "./handlers/friend";
import { postHandlers } from "./handlers/post";
import { userHandlers } from "./handlers/user";

export const server = {
  ...firendsHandlers,
  ...postHandlers,
  ...userHandlers,
};
