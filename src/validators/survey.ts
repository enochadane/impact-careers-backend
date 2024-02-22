import Joi from 'joi';

export const generalInfoSchema = Joi.object({
  legallyAuthorized: Joi.boolean(),
  bio: Joi.string(),
  currentCountry: Joi.string(),
  currentRegion: Joi.string(),
  currentCity: Joi.string(),
});
