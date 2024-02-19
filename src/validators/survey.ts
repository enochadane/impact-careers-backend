import Joi from 'joi';

export const generalInfoSchema = Joi.object({
  params: {
    surveyId: Joi.string(),
  },
  body: {
    legallyAuthorized: Joi.boolean(),
    bio: Joi.string(),
    currentCountry: Joi.string(),
    currentRegion: Joi.string(),
    currentCity: Joi.string(),
  },
});
