import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import type {
  GenerateRegistrationOptionsOpts,
  GenerateAuthenticationOptionsOpts,
  VerifyRegistrationResponseOpts,
  VerifyAuthenticationResponseOpts,
} from '@simplewebauthn/server';

const rpName = 'MentoraI';
const rpID = process.env.REPLIT_DEV_DOMAIN?.split(':')[0] || 'localhost';
const origin = process.env.NODE_ENV === 'production' 
  ? `https://${process.env.REPLIT_DEV_DOMAIN}`
  : `https://${rpID}:5000`;

export { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse };
export { rpName, rpID, origin };
export type { GenerateRegistrationOptionsOpts, GenerateAuthenticationOptionsOpts, VerifyRegistrationResponseOpts, VerifyAuthenticationResponseOpts };
