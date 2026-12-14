import { SharedArray } from 'k6/data';

export const users = new SharedArray('users', () => JSON.parse(open('../../data/users.json')));
export const searchTerms = new SharedArray('searchTerms', () => JSON.parse(open('../../data/search-terms.json')),
);
