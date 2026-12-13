import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/users.js";

export interface TokenPayload {
  sub: string;
  email: string;
  name: string;
}

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set in .env");
  return secret;
};

export const findUserByEmail = (email: string) => UserModel.findOne({ email });

export const createUser = async (name: string, email: string, password: string) => {
  const passwordHash = await argon2.hash(password);
  return UserModel.create({ name, email, passwordHash });
};

export const checkPassword = (passwordHash: string, password: string) =>
  argon2.verify(passwordHash, password);

export const createToken = (user: { id: string; email: string; name: string }) => {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "1h") as NonNullable<jwt.SignOptions["expiresIn"]>;
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, getSecret(), { expiresIn });
};

export const verifyToken = (token: string) =>
  jwt.verify(token, getSecret()) as TokenPayload;