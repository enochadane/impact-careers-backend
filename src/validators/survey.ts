import Joi from 'joi';

export const generalInfoSchema = Joi.object({
  legallyAuthorized: Joi.boolean(),
  bio: Joi.string(),
  currentCountry: Joi.string(),
  currentRegion: Joi.string(),
  currentCity: Joi.string(),
});

export const skillSchema = Joi.object({
  name: Joi.string().required(),
});

export const skillByIdSchema = Joi.object({
  id: Joi.string().uuid().required(),
});

export const skillSurveySchema = Joi.object({
  skillIds: Joi.array().items(Joi.string().required()).required(),
});
