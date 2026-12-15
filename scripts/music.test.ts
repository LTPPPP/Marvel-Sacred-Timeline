import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchAlbum, pickTrack } from './music.ts';

const album = (collectionName: string, releaseDate: string) => ({ wrapperType: 'collection', collectionId: 1, collectionName, artistName: 'x', releaseDate });
const track = (trackName: string) => ({ ...album('a', '2008'), wrapperType: 'track', trackName, previewUrl: 'p' });

test('album must be the same title, a soundtrack, and the same year', () => {
  const list = [album('Iron Man 2', '2010-01-01'), album('Iron Man (Original Motion Picture Soundtrack)', '2008-04-01')];
  assert.equal(matchAlbum({ title: 'Iron Man', release: '2008-05-02' }, list)?.collectionName, 'Iron Man (Original Motion Picture Soundtrack)');
  assert.equal(matchAlbum({ title: 'The Punisher (1989)', release: '1989-10-05' }, [album('The Punisher (Original Score)', '2004-04-01')]), null);
});

test('theme track: named after the title, else main title or theme, else the first', () => {
  assert.equal(pickTrack({ title: 'Iron Man' }, [track('Driving With the Top Down'), track('Iron Man (2008 Version)')])?.trackName, 'Iron Man (2008 Version)');
  assert.equal(pickTrack({ title: 'Thor: Ragnarok' }, [track('Ragnarok Suite'), track('Grandmaster')])?.trackName, 'Ragnarok Suite');
  assert.equal(pickTrack({ title: 'Loki' }, [track('Sacred Timeline')])?.trackName, 'Sacred Timeline');
});
