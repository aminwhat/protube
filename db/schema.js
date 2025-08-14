export const DownloadSchema = {
  name: 'Download',
  properties: {
    _id: 'int',
    name: 'string',
    author: 'string',
    link: 'string',
    queue: 'string',
    location: 'string',
    status: 'string',
  },
  primaryKey: '_id',
};
