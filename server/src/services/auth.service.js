const Organization = require('../models/Organization');
const AppError = require('../utils/AppError');
const { hashPassword, comparePassword } = require('../utils/password');
const { signAuthToken, verifyAuthToken } = require('../utils/jwt');

const issueTokenForOrg = (organization) =>
  signAuthToken({
    sub: organization._id.toString(),
    role: organization.role,
  });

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

  const token = issueTokenForOrg(organization);

  return { organization, token };
};

const loginOrganization = async ({ email, password, allowedRoles = null }) => {
  const organization = await Organization.findOne({ email }).select('+passwordHash');

  const isPasswordValid = organization
    ? await comparePassword(password, organization.passwordHash)
    : false;

  if (!organization || !isPasswordValid) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (allowedRoles && !allowedRoles.includes(organization.role)) {
    throw new AppError(403, 'Access denied for this account role');
  }

  if (!organization.isActive) {
    throw new AppError(
      403,
      'Organization account is deactivated. Please contact an administrator.'
    );
  }

  const token = issueTokenForOrg(organization);

  return { organization, token };
};

const getOrganizationFromToken = async (token) => {
  if (!token) {
    throw new AppError(401, 'Authentication required');
  }

  const decoded = verifyAuthToken(token);
  const organization = await Organization.findById(decoded.sub);

  if (!organization) {
    throw new AppError(401, 'Authentication required');
  }

  if (!organization.isActive) {
    throw new AppError(403, 'Organization account is deactivated');
  }

  return organization;
};

module.exports = {
  signupOrganization,
  loginOrganization,
  getOrganizationFromToken,
};
