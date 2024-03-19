import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

import { skillSchema } from '../validators/survey';
import { uuidSchema } from '../validators';

const prisma = new PrismaClient();

export const createSkill = async (req: Request, res: Response) => {
  const { name } = req.body;

  const { error } = skillSchema.validate({
    name,
  });

  if (error) {
    console.log('validation error', error);
    return res.status(422).json({ message: error.details[0].message });
  }

  try {
    const skill = await prisma.skill.create({
      data: {
        name,
      },
    });
    if (!skill) {
      return res.status(500).json({ message: 'Error creating skill' });
    }
    res.status(201).json({ skill });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getSkillById = async (req: Request, res: Response) => {
  const { id } = req.params;

  const { error } = uuidSchema.validate({
    id,
  });

  if (error) {
    console.log('validation error', error);
    return res.status(422).json({ message: error.details[0].message });
  }

  try {
    const skill = await prisma.skill.findUnique({
      where: {
        id,
      },
    });
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    res.status(200).json({ skill });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getAllSkills = async (req: Request, res: Response) => {
  try {
    const skills = await prisma.skill.findMany();
    res.status(200).json({ skills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateSkill = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name } = req.body;

  const { error: idValidationError } = uuidSchema.validate({
    id,
  });

  const { error: nameValidationError } = skillSchema.validate({
    name,
  });

  if (idValidationError) {
    return res
      .status(422)
      .json({ message: idValidationError.details[0].message });
  }

  if (nameValidationError) {
    return res
      .status(422)
      .json({ message: nameValidationError.details[0].message });
  }

  try {
    const skill = await prisma.skill.update({
      where: {
        id,
      },
      data: {
        name,
      },
    });
    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }
    res.status(200).json({ skill });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteSkill = async (req: Request, res: Response) => {
  const { id } = req.params;

  const { error } = uuidSchema.validate({
    id,
  });

  if (error) {
    console.log('validation error', error);
    return res.status(422).json({ message: error.details[0].message });
  }

  try {
    await prisma.skill.delete({
      where: {
        id,
      },
    });
    res.status(200).json({ message: 'Skill deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error deleting skill' });
  }
};
