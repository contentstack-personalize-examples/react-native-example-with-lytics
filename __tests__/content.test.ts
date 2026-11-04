import { contentFor, defaultContent, targetedContent } from '../src/lib/content';

describe('contentFor', () => {
  it('shows the default content when no variant is active', () => {
    expect(contentFor(null)).toBe(defaultContent);
  });

  it('shows the audience-targeted content for an active variant', () => {
    expect(contentFor('0')).toBe(targetedContent);
  });
});
