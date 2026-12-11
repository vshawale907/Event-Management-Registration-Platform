const Organization = require('../models/Organization');
const AppError = require('../utils/AppError');
const { hashPassword } = require('../utils/password');
const { signAuthToken } = require('../utils/jwt');

const signupOrganization = async ({
  name,
  email,
  phone,
  password,
  description,
  logo = '',
}) => {
  const existing = await Organization.findOne({ email });
  if (existing) {
    throw new AppError(409, 'An organization with this email already exists');
  }

  const passwordHash = await hashPassword(password);

  const organization = await Organization.create({
    name,
    email,
    phone,
    passwordHash,
    logo,
    description,
    role: 'org',
  });

  const token = signAuthToken({
    sub: organization._id.toString(),
    role: organization.role,
  });

  return { organization, token };
};

module.exports = {
  signupOrganization,
};
