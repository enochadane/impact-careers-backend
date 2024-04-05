import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { roleSchema } from '../validators/role';

const prisma = new PrismaClient();

export const getRoles = async (req: Request, res: Response) => {
  try {
    const roles = await prisma.role.findMany();

    res.status(200).json({ roles });
  } catch (error) {
    console.error('Error in getRoles controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const createRole = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;

    const { error } = roleSchema.validate({
      name,
      description,
    });
    if (error) {
      console.log('validation error', error);
      return res.status(422).json({ error: error.details[0].message });
    }

    const newRole = await prisma.role.create({
      data: {
        name,
        description,
      },
    });

    res
      .status(201)
      .json({ message: 'Role created successfully', role: newRole });
  } catch (error) {
    console.error('Error in createRole controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteRole = async (req: Request, res: Response) => {
  try {
    const roleId = Number(req.params.id);

    if (isNaN(roleId)) {
      return res.status(400).json({ message: 'Invalid role ID' });
    }

    await prisma.role.delete({
      where: {
        id: roleId,
      },
    });

    res.status(200).json({ message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Error in deleteRole controller:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
