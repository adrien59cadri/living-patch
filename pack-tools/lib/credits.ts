/** Shared by validation and the offline Credits page. Keep project-specific data
 * separate from third-party datasets and the citations on individual facts. */
export const dataLicenses = {
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
};

export interface DatasetCredit {
  id: string;
  name: string;
  authors: string;
  source: string;
  version: string;
  use: string;
  changes: string;
  license: keyof typeof dataLicenses;
}

export const credits: DatasetCredit[] = [
  {
    id: 'phylopic-zero', name: 'PhyloPic silhouettes', authors: 'PhyloPic contributors listed below',
    source: 'https://www.phylopic.org/', version: 'December 2026 selection',
    use: 'Animal, plant and fungus shapes for the game.',
    changes: 'We use flat outlines, scale them to fit and reuse some for related species.',
    license: 'CC0 1.0',
  },
  {
    id: 'phylopic-public', name: 'PhyloPic public domain silhouettes', authors: 'Marie Attard, Ando and Brian O’Meara',
    source: 'https://www.phylopic.org/', version: 'December 2026 selection',
    use: 'Crow family, fish and turtle shapes.',
    changes: 'We scale these outlines to fit the game.',
    license: 'Public domain',
  },
];

export const silhouettes: Record<string, { author: string; dataset: string }> = {
  'a1dbdfde-2c4f-4ce9-b10f-cea0c12c51d4': { author: 'Kamil S. Jaron', dataset: 'phylopic-zero' },
  '78213f34-703a-4730-87c9-fdc933a3e00b': { author: 'Guillaume Dera', dataset: 'phylopic-zero' },
  'b199a5f5-20c4-4cc9-9c54-1b51578c2487': { author: 'Mattia Menchetti', dataset: 'phylopic-zero' },
  'f8c4e148-3f5f-4a0c-ae7f-f0374fdc7c90': { author: 'Takahashi (modified by T. Michael Keesey)', dataset: 'phylopic-zero' },
  '36a06b66-6eda-44a9-ae5f-cf28fcba7023': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  'ca88c3ed-7265-4837-bec6-7aea150992fd': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  'f787cef9-1801-4387-8f6c-4234b5c8d72a': { author: 'Jeff Haight', dataset: 'phylopic-zero' },
  '1042852a-ac13-4679-8d57-c31c2dce8513': { author: 'Marie Attard', dataset: 'phylopic-public' },
  'cfd0917f-1fc1-422f-ac80-9c2dc2a85762': { author: 'Mattia Menchetti', dataset: 'phylopic-zero' },
  '36543d34-f5d6-48a1-818f-eca72bfe1a19': { author: 'Wouter Koch', dataset: 'phylopic-zero' },
  '97f833ff-fcd8-4113-8948-721c75372462': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  'af8e51f1-6bd8-4c09-8ab0-e7d0c364d2d2': { author: 'Ando', dataset: 'phylopic-public' },
  'fba8695f-deb3-419b-8553-5a60574474d5': { author: 'Vijay Karthick', dataset: 'phylopic-zero' },
  'c511abe7-208f-4d69-b18b-9f7aa521abed': { author: 'Wouter Koch', dataset: 'phylopic-zero' },
  'a2f55cfe-3209-4b67-a1e4-5010398fd44d': { author: 'Edwin Price', dataset: 'phylopic-zero' },
  'e7ba011c-6172-47ca-84bf-0dfc87b47a32': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  '2bf1e800-5384-45cd-a533-ac940b8eadd6': { author: 'Ferran Sayol', dataset: 'phylopic-zero' },
  '9e0ee363-98ac-4270-a236-0ada224cfa1d': { author: 'Nathan Jay Baker', dataset: 'phylopic-zero' },
  '7177015d-b6d7-4d7e-928c-0d88b6734941': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  '04974d78-9b2c-4011-ba96-5c79e6d49bc5': { author: 'Rachel T Mason', dataset: 'phylopic-zero' },
  '48d062be-1181-4602-8198-462b6eccbafb': { author: 'Caleb M. Gordon', dataset: 'phylopic-zero' },
  'f00121ab-a5c5-4bb4-8b88-51bd16122916': { author: 'Mattia Menchetti / Yan Wong', dataset: 'phylopic-zero' },
  '8cec794d-6310-4ead-927c-5994dd487270': { author: 'Cristian Gutierrez-Ibanez', dataset: 'phylopic-zero' },
  '9208fe95-60e3-4c10-8705-0ad6b1024955': { author: 'Matthew Speight', dataset: 'phylopic-zero' },
  '68721107-d9ec-4ff0-9747-07e0d098b10f': { author: 'Jessica Tingle', dataset: 'phylopic-zero' },
  'a05004e3-75c4-40b4-bb99-93228730a37a': { author: 'Stacy Farina', dataset: 'phylopic-zero' },
  '43afe2df-ab6c-47e6-a105-c0a82b8af1c5': { author: 'Carlo De Rito', dataset: 'phylopic-zero' },
  '1a6160a0-c1c0-456a-af04-43bb365b3e87': { author: "Brian O'Meara", dataset: 'phylopic-public' },
  'acab7795-7403-4a93-b68d-1502c9f0d955': { author: 'Andy Wilson', dataset: 'phylopic-zero' },
  '5d38ae89-8938-427d-ba49-3ae4cde0016c': { author: 'Guillaume Dera', dataset: 'phylopic-zero' },
  '1ae252c6-c345-4174-8aef-72f134ddea2d': { author: 'Ferran Sayol', dataset: 'phylopic-zero' },
};

export function creditErrors(used: string[], list = credits): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const item of list) {
    if (ids.has(item.id)) errors.push('Duplicate credit for ' + item.id);
    ids.add(item.id);
    if (!Object.prototype.hasOwnProperty.call(dataLicenses, item.license)) errors.push('Unaccepted data license for ' + item.id);
    if (![item.name, item.authors, item.version, item.use, item.changes].every(text => text?.trim()) ||
      !item.source.startsWith('https://')) errors.push('Incomplete credit for ' + item.id);
  }
  for (const id of new Set(used)) if (!ids.has(id)) errors.push('Missing dataset credit for ' + id);
  return errors;
}
