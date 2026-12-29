import { expect } from 'chai';
import { readFileSync } from 'fs';

describe('package dependencies', (): void => {
  it('should declare the player world registry used by city capture at runtime', (): void => {
    const { dependencies, devDependencies } = JSON.parse(
      readFileSync('package.json', 'utf8')
    );

    expect(dependencies).to.have.property('@civ-clone/core-player-world');
    expect(devDependencies).not.to.have.property(
      '@civ-clone/core-player-world'
    );
  });
});
