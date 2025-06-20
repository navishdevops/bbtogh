import util from 'src/host/util';

describe('host util', () => {
  describe('escapeSelector', () => {
    it('throws an error when selector not defined', () => {
      expect(() => {
        util.escapeSelector();
      }).toThrow();
    });

    it('escapes given string', () => {
      const testString = '!"#$%&\'()*+,.\/:;<=>?@[\\\]^`{|}~test';
      const expectedString = '\\!\\"\\#\\$\\%\\&\\\'\\(\\)\\*\\+\\,\\.\\/\\:\\;\\<\\=\\>\\?\\@\\[\\\\\\\]\\^\\`\\{\\|\\}\\~test';
      expect(util.escapeSelector(testString)).toEqual(expectedString);
    });

    it('does not escape string if there are no special characters', () => {
      const testString = 'this is a string';
      expect(util.escapeSelector(testString)).toEqual(testString);
    });
  });

  describe('stringToDimension', () => {
    it('return formatted string (px) given a string', () => {
      const dimension = '100px';
      expect(util.stringToDimension(dimension)).toEqual(dimension);
    });

    it('return formatted string (%) given a string', () => {
      const dimension = '100%';
      expect(util.stringToDimension(dimension)).toEqual(dimension);
    });

    it('defaults to px', () => {
      const dimension = '100';
      expect(util.stringToDimension(dimension)).toEqual(`${dimension}px`);
    });

    it('defaults to px (number)', () => {
      const dimension = 100;
      expect(util.stringToDimension(dimension)).toEqual(`${dimension}px`);
    });
  });

  describe('guessIsJiraFromMetaTag', ()=>{
    beforeEach(() => {
      // Remove all meta tags from the document head before each test
      const metaTags = document.head.getElementsByTagName('meta');
      while (metaTags[0]) {
        metaTags[0].parentNode.removeChild(metaTags[0]);
      }
    });
    it('should return true if page contains Jira application-name meta tag', ()=>{
      var jiraMetaTag = document.createElement('meta');
      jiraMetaTag.setAttribute('name', 'application-name');
      jiraMetaTag.setAttribute('content', 'JIRA');
      document.head.appendChild(jiraMetaTag);

      expect(util.guessIsJiraFromMetaTag()).toEqual(true);
    })
    it('should return false if page contains non-Jira application-name meta tag ', ()=>{
      var nonJiraMetaTag = document.createElement('meta');
      nonJiraMetaTag.setAttribute('name', 'application-name');
      nonJiraMetaTag.setAttribute('content', 'Bitbucket');

      document.head.appendChild(nonJiraMetaTag);
      expect(util.guessIsJiraFromMetaTag()).toEqual(false);
    })
    it('should return false if page does not have application-name meta tag ', ()=>{
      expect(util.guessIsJiraFromMetaTag()).toEqual(false);
    })
  })
});

