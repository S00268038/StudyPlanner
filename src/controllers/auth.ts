import type { Request, Response } from "express";
import { registerInput, loginInput } from "../validation/schemas.js";
import * as service from "../services/auth.js";

export const register = async (req: Request, res: Response) => {
  const result = registerInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  const { name, email, password } = result.data;

  if (await service.findUserByEmail(email)) {
    res.status(409).json({ message: "Email already registered" }); return;
  }

  const user = await service.createUser(name, email, password);
  res.status(201).json({ _id: user.id, name: user.name, email: user.email });
};

export const login = async (req: Request, res: Response) => {
  const result = loginInput.safeParse(req.body);
  if (!result.success) { res.status(400).json({ errors: result.error.issues }); return; }

  const { email, password } = result.data;
  const user = await service.findUserByEmail(email);

  // same message for a wrong email or a wrong password, so attackers learn nothing
  if (!user || !(await service.checkPassword(user.passwordHash, password))) {
    res.status(401).json({ message: "Invalid email or password" }); return;
  }

  res.status(200).json({ token: service.createToken(user) });
};