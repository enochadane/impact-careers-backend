import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

import { PrismaClient } from '@prisma/client';
import { signupSchema } from '../validators/auth';

const prisma = new PrismaClient();

export const signup = async (req: Request, res: Response) => {
  try {
    const { firstName, lastName, email, password, roleId } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });
    if (existingUser != null) {
      return res.status(422).json({
        message: 'User with this email already exists!',
      });
    }

    const { error } = signupSchema.validate({
      firstName,
      lastName,
      email,
      password,
      roleId,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        id: uuidv4(),
        firstName,
        lastName,
        email,
        password: hashedPassword,
        roleId,
      },
    });

    res
      .status(201)
      .json({ message: 'User created successfully', user: newUser });
  } catch (error) {
    console.error('Error in signup controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
