import { describe, expect, it } from '@jest/globals';

import languageAssertions from '../../../../test/unit/utils/languageAssertions';
import { CommonContent } from '../../common/common.content';

import { generateContent } from './content';

// Shared test data
const caseReference = '1234567890123456';
const childrenFirstName = 'John';
const userCase = {
  hyphenatedCaseRef: caseReference,
  childrenFirstName,
};

// Expected panel content English
const expectedEnPanelContent = `
  Application reference number<br>
    <strong>${caseReference}</strong>
    <br><br>
    Child's first name<br>
    <strong>${childrenFirstName}</strong>`;

// Expected panel content Welsh
const expectedCyPanelContent = `
  Cyfeirnod y cais<br>
    <strong>${caseReference}</strong>
    <br><br>
    Enw cyntaf y plentyn<br>
    <strong>${childrenFirstName}</strong>`;

// Expected English content full text
const enContent = {
  title: 'Your application has been submitted',
  panelContent: expectedEnPanelContent,
  emailSentConfirmation: 'We have sent a confirmation to the email addresses registered. ',
  line1:
    'The application will now be sent to the court for processing. If you did not upload the Annex A as part of the evidence for the application, you should email this directly to the court as soon as possible to prevent delays and reminders from being sent. ',
  line2: 'An email will be sent to the applicants to let them know that their application is with the court.',
  line3:
    'You should discuss any attendance at the hearings with the applicants. Particularly if there is a risk that the birth parents may be there.',
};

// Expected Welsh content full text
const cyContent = {
  title: 'Mae eich cais wedi cael ei gyflwyno',
  panelContent: expectedCyPanelContent,
  emailSentConfirmation: 'Rydym wedi anfon e-bost cadarnhad i’r cyfeiriadau e-bost a gofrestrwyd.',
  line1:
    'Bydd y cais nawr yn cael ei anfon i’r llys i’w brosesu. Os na wnaethoch uwchlwytho Atodiad A fel rhan o’r dystiolaeth ar gyfer y cais, dylech e-bostio hwn yn uniongyrchol i’r llys cyn gynted â phosib i atal oedi a negeseuon atgoffa rhag cael eu hanfon.',
  line2: 'Fe anfonir e-bost at y ceiswyr i’w hysbysu bod eu cais wedi cyrraedd y llys. ',
  line3:
    'Dylech drafod unrhyw bresenoldeb yn y gwrandawiadau gyda’r ceiswyr. Yn enwedig os oes risg y gallai’r rhieni genedigol fod yno.',
};

// Test text matches expected content for both English and Welsh
describe('application-submitted > content English', () => {
  // Arrange
  const commonContentEn = {
    language: 'en',
    userCase,
  } as CommonContent;

  // Act - generateContent() |  Assert - languageAssertions()
  it('returns expected English content', () => {
    languageAssertions('en', enContent, () => generateContent(commonContentEn));
  });
});

describe('application-submitted > content Welsh', () => {
  // Arrange
  const commonContentCy = {
    language: 'cy',
    userCase,
  } as CommonContent;

  // Act - generateContent() |  Assert - languageAssertions()
  it('returns expected Welsh content', () => {
    languageAssertions('cy', cyContent, () => generateContent(commonContentCy));
  });
});

// Test key information displayed inside govuk panel so highlighted to user
describe('panel content', () => {
  // Arrange - for panel content tests
  const confirmationUserCase = {
    hyphenatedCaseRef: '1234567890123456',
    childrenFirstName: 'John',
  };

  // Act
  it('includes child first name in English panel content', () => {
    const result = generateContent({
      language: 'en',
      userCase: confirmationUserCase,
    } as CommonContent);

    // Assert
    expect(result.panelContent).toContain('John');
  });

  it('includes child first name in Welsh panel content', () => {
    // Act
    const result = generateContent({
      language: 'cy',
      userCase: confirmationUserCase,
    } as CommonContent);

    // Assert
    expect(result.panelContent).toContain('John');
  });

  it('includes application reference number in English panel content', () => {
    // Act
    const result = generateContent({
      language: 'en',
      userCase: confirmationUserCase,
    } as CommonContent);

    // Assert
    expect(result.panelContent).toContain('1234567890123456');
  });

  it('includes application reference number in Welsh panel content', () => {
    // Act
    const result = generateContent({
      language: 'cy',
      userCase,
    } as CommonContent);

    // Assert
    expect(result.panelContent).toContain('1234567890123456');
  });
});
