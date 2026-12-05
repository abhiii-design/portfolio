/*
  YOUR VIDEOS: this is the only file you need to edit to add work.

  title     : text shown on the card and in the video popup
  youtubeId : the code after "v=" or "youtu.be/" in your video link
              (pasting the full link also works). Unlisted videos are fine.
  thumbnail : optional image path or URL, e.g. "images/film-1.jpg" (16:9).
              Leave "" to use YouTube's thumbnail, or a placeholder if
              there's no youtubeId yet.

  To add a card, copy a line. To remove one, delete its line.
*/
const PORTFOLIO = [
  {
    heading: "Documentary Style",
    videos: [
      { title: "Documentary Edit  01", youtubeId: "https://youtu.be/L83o6vnmYI0", thumbnail: "" },
      { title: "Documentary Edit  02", youtubeId: "Eu48aT3ffhE", thumbnail: "" },
      { title: "Documentary Edit  03", youtubeId: "", thumbnail: "" },
      { title: "Documentary Edit  04", youtubeId: "", thumbnail: "" },
    ],
  },
  {
    heading: "Motion Graphics & Animation",
    videos: [
      { title: "Motion Project 01", youtubeId: "hPGwWoRCEnE", thumbnail: "" },
      { title: "Motion Project 02", youtubeId: "1Op8HHPw-kk", thumbnail: "" },
      { title: "Motion Project 03", youtubeId: "HlZdU1TyK8g", thumbnail: "" },
      { title: "Motion Project 04", youtubeId: "-79cvHVQkmQ", thumbnail: "" },
    ],
  },/*
  {
    heading: "Commercial & Social Media Edits",
    videos: [
      { title: "Commercial Project 01", youtubeId: "", thumbnail: "" },
      { title: "Commercial Project 02", youtubeId: "", thumbnail: "" },
      { title: "Commercial Project 03", youtubeId: "", thumbnail: "" },
      { title: "Commercial Project 04", youtubeId: "", thumbnail: "" },
    ],
  },*/
  {
    heading: "Vertical Reels",
    portrait: true, // 9:16 cards and player (use 9:16 thumbnails)
    videos: [
      { title: "Reel 01", youtubeId: "https://www.youtube.com/shorts/X-JSGCg-Amo", thumbnail: "" },
      { title: "Reel 02", youtubeId: "https://www.youtube.com/shorts/QihD2VngaYk", thumbnail: "" },
      { title: "Reel 03", youtubeId: "", thumbnail: "" },
      { title: "Reel 04", youtubeId: "", thumbnail: "" },
      { title: "Reel 05", youtubeId: "", thumbnail: "" },
      { title: "Reel 06", youtubeId: "", thumbnail: "" },
    ],
  },
];
