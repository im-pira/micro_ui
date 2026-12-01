export type Track = {
    title: string;
    artist: string;
    audio: string;
    artwork: string;
    store: string;
};

// Official iTunes catalog previews are streamed directly from Apple's CDN.
export const tracks = [
    {
        title: "SaWaDiKa",
        artist: "LISA",
        audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/dd/d1/c1/ddd1c190-74da-b75d-983f-d6f543ec66f9/mzaf_16465119865770333581.plus.aac.p.m4a",
        artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/1d/de/67/1dde6726-f217-b447-46cd-94d5f9621797/196874712696.jpg/20x20bb.jpg",
        store: "https://music.apple.com/us/album/sawadika/6804002989?i=6804002992&app=itunes",
    },
    {
        title: "Call Out My Name",
        artist: "The Weeknd",
        audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/d5/0a/ca/d50aca46-f871-b774-077a-22cbb42df336/mzaf_7520446500958405524.plus.aac.p.m4a",
        artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/db/22/4e/db224ee0-b058-5d06-9a8c-fa10662bd58e/18UMGIM17205.rgb.jpg/20x20bb.jpg",
        store: "https://music.apple.com/us/album/call-out-my-name/1363308558?i=1363308560&app=itunes",
    },
    {
        title: "Abracadabra",
        artist: "Lady Gaga",
        audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/66/ae/23/66ae23ad-76f2-cc89-bcef-8592f03f4a74/mzaf_3200208882053923784.plus.aac.p.m4a",
        artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/54/64/2c/54642c8f-4c6c-5e55-45ea-475f98cf74b4/25UMGIM06790.rgb.jpg/20x20bb.jpg",
        store: "https://music.apple.com/us/album/abracadabra/1793869707?i=1793869710&app=itunes",
    },
    {
        title: "Y Qué Fue?",
        artist: "Don Miguelo",
        audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c7/ea/58/c7ea58d9-4a69-373c-a6bc-cc584d24da47/mzaf_17003783755037898911.plus.aac.p.m4a",
        artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/88/9d/a6/889da6ac-8275-8194-da2a-cbf53f555e8f/755773116723.png/20x20bb.jpg",
        store: "https://music.apple.com/us/album/y-qu%C3%A9-fue/1708289077?i=1708289078&app=itunes",
    },
    {
        title: "Follow You",
        artist: "Noizy",
        audio: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/9d/8b/8a/9d8b8aae-f03a-9e98-9136-35d1ba3937a6/mzaf_7318227574417888385.plus.aac.p.m4a",
        artwork: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/28/45/f8/2845f8f1-d754-a8d8-69b1-7aecf8c11d01/24UM1IM17511.rgb.jpg/20x20bb.jpg",
        store: "https://music.apple.com/us/album/follow-you/1776618464?i=1776618465&app=itunes",
    },
] satisfies [Track, ...Track[]];
