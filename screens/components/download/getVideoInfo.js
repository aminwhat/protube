import ytdl from 'react-native-ytdl';

export const getInfo = async URL => {
  let data = {};
  data.VideoLinks = [];
  let info = await ytdl.getInfo(URL);
  info.formats.map(e => {
    console.log(e);
    if (e.itag === 251) {
      data.AudioLink = e.url;
    }
    if (e.hasVideo === true && e.hasAudio === false) {
      data.VideoLinks.push({
        container: e.container,
        itag: e.itag,
        qualityLabel: e.qualityLabel,
        url: e.url,
      });
    }
  });
  data.Name = info.videoDetails.title;
  data.Description = info.videoDetails.description;
  data.ImageLink =
    info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 1].url;
  data.LowImageLink =
    info.videoDetails.thumbnails[info.videoDetails.thumbnails.length - 2].url;

  data.Views = info.videoDetails.viewCount;
  data.Category = info.videoDetails.category;
  data.Author = {
    name: info.videoDetails.author.name,
    thumbnail:
      info.videoDetails.author.thumbnails[
        info.videoDetails.author.thumbnails.length - 1
      ].url,
  };
  return data;
};
