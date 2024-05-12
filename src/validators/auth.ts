import Joi from 'joi';

export const signupSchema = Joi.object({
  firstName: Joi.string().min(2).required(),
  lastName: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  companyName: Joi.string().min(2).optional(),
  position: Joi.string().min(2).optional(),
  roleNames: Joi.array()
    .items(Joi.string().valid('EMPLOYEE', 'EMPLOYER'))
    .required(),
});

export const signInSchema = Joi.object({
  email: Joi.string().email().required(),
});

export const verifyOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().required(),
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});
