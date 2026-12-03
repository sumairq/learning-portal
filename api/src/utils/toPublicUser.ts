import type { IUser } from "../models/user.js";

export const toPublicUser = (user: IUser) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};
