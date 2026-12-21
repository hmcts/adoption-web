import config from 'config';
import { when } from 'jest-when';
import nock from 'nock';

import { CALLBACK_URL } from '../../../steps/urls';

import { getEndGlobalSessionUrl, getRedirectUrl, getSystemUser, getUserDetails } from './oidc';

config.get = jest.fn();

const token = config['mockData']['authToken'];
const mockedEmail = config['mockData']['email'];
const mockedGivenName = config['mockData']['givenName'];
const mockedId = config['mockData']['id'];
const mockedFamilyName = config['mockData']['familyName'];
const mockedRoles = config['mockData']['roles'];

describe('getRedirectUrl', () => {
  afterEach(() => {
    nock.cleanAll();
  });

  test('should create a valid URL to redirect to the login screen', () => {
    when(config.get)
      .calledWith('services.idam.clientID')
      .mockReturnValue('adoption-web')
      .calledWith('services.idam.authorizationScope')
      .mockReturnValue('openid profile roles')
      .calledWith('services.idam.authorizationURL')
      .mockReturnValue('https://idam-web-public/o/authorize');

    expect(getRedirectUrl('http://localhost', CALLBACK_URL)).toBe(
      'https://idam-web-public/o/authorize?client_id=adoption-web&response_type=code&redirect_uri=http://localhost/receiver&scope=openid%20profile%20roles'
    );
  });
});

describe('getEndGlobalSessionUrl', () => {
  test('should create a valid URL to end global session', () => {
    when(config.get).calledWith('services.idam.endSessionURL').mockReturnValue('https://test/endSession');

    const result = getEndGlobalSessionUrl('http://localhost', CALLBACK_URL, 'mock-id-token');

    const url = new URL(result);
    expect(`${url.origin}${url.pathname}`).toBe('https://test/endSession');
    expect(url.searchParams.get('post_logout_redirect_uri')).toBe('http://localhost/receiver');
    expect(url.searchParams.get('id_token_hint')).toBe('mock-id-token');
  });
});

describe('getUserDetails', () => {
  afterEach(() => {
    nock.cleanAll();
  });

  test('should exchange a code for a token and decode a JWT to get the user details', async () => {
    when(config.get)
      .calledWith('services.idam.clientID')
      .mockReturnValue('adoption-web')
      .calledWith('services.idam.clientSecret')
      .mockReturnValue('mock-secret')
      .calledWith('services.idam.tokenURL')
      .mockReturnValue('http://idam-service/o/token');

    nock('http://idam-service').post('/o/token').reply(200, {
      access_token: token,
      id_token: token,
    });

    const result = await getUserDetails('http://localhost', '123', CALLBACK_URL);
    expect(result).toStrictEqual({
      accessToken: token,
      email: mockedEmail,
      givenName: mockedGivenName,
      familyName: mockedFamilyName,
      id: mockedId,
      roles: mockedRoles,
      idToken: token,
    });
  });
});

describe('getCaseWorkerUser', () => {
  afterEach(() => {
    nock.cleanAll();
  });

  test('should retrieve a token with caseworker username and password then decode the JWT to get user details', async () => {
    when(config.get)
      .calledWith('services.idam.clientID')
      .mockReturnValue('adoption-web')
      .calledWith('services.idam.clientSecret')
      .mockReturnValue('mock-secret')
      .calledWith('services.idam.tokenURL')
      .mockReturnValue('http://idam-service/o/token')
      .calledWith('services.idam.systemUsername')
      .mockReturnValue('system-user')
      .calledWith('services.idam.systemPassword')
      .mockReturnValue('system-pass');

    nock('http://idam-service').post('/o/token').reply(200, {
      access_token: token,
      id_token: token,
    });

    const result = await getSystemUser();
    expect(result).toStrictEqual({
      accessToken: token,
      email: mockedEmail,
      givenName: mockedGivenName,
      familyName: mockedFamilyName,
      id: mockedId,
      roles: mockedRoles,
      idToken: token,
    });
  });
});
