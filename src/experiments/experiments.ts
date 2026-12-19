import { lazy } from "react";

export const experimentCategories = {
  controls: "Buttons & Controls",
  cards: "Cards",
  skeuomorphism: "Skeuomorphism",
  inputs: "Inputs",
  animations: "Animations",
  miscellaneous: "Miscellaneous",
};

type ExperimentCategory = keyof typeof experimentCategories;

export const experiments = [
  { name: "mac doc", path: "/experiments/mac-doc", category: "skeuomorphism", Component: lazy(() => import("./mac-dock/MacDock")) },
  { name: "profile popup", path: "/experiments/profile-popup", category: "animations", Component: lazy(() => import("./profile-popup/ProfilePopup")) },
  { name: "black card stack", path: "/experiments/blackcard-stack", category: "cards", Component: lazy(() => import("./black-card-stack/BlackCardStack")) },
  { name: "voice chat expand", path: "/experiments/voice-chat-expand", category: "miscellaneous", Component: lazy(() => import("./voice-chat-expand/VoiceChatExpand")) },
  { name: "search box", path: "/experiments/search-box", category: "inputs", Component: lazy(() => import("./search-box/SearchBox")) },
  { name: "calendar", path: "/experiments/calender", category: "inputs", Component: lazy(() => import("./calendar/Calendar")) },
  { name: "love toggle", path: "/experiments/love-toggle", category: "controls", Component: lazy(() => import("./love-toggle/LoveToggle")) },
  { name: "knob rotator", path: "/experiments/knob", category: "controls", Component: lazy(() => import("./knob/Knob")) },
  { name: "wallet holder", path: "/experiments/wallet-holder", category: "skeuomorphism", Component: lazy(() => import("./wallet-holder/WalletHolder")) },
  { name: "profilecard", path: "/experiments/profile-card", category: "cards", Component: lazy(() => import("./profile-card/ProfileCard")) },
  { name: "ASCII lab", path: "/experiments/ascii-lab", category: "animations", Component: lazy(() => import("./ascii-lab/AsciiLab")) },
  { name: "Camera control panel", path: "/experiments/camera-control-panel", category: "skeuomorphism", Component: lazy(() => import("./camera-control-panel/CameraControlPanel")) },
  { name: "Feature card", path: "/experiments/feature-card", category: "cards", Component: lazy(() => import("./feature-card/FeatureCard")) },
  { name: "Delete button", path: "/experiments/delete-button", category: "controls", Component: lazy(() => import("./delete-button/DeleteButton")) },
  { name: "Dust Delete Button", path: "/experiments/dust-delete-button", category: "controls", Component: lazy(() => import("./dust-delete-button/DustDeleteButton")) },
  { name: "Matrix Orb", path: "/experiments/matrix-orb", category: "animations", Component: lazy(() => import("./matrix-orb/MatrixOrb")) },
  { name: "NFT Card", path: "/experiments/NFT-card", category: "cards", Component: lazy(() => import("./nft-collectible-card/NFTCard")) },
  { name: "Switch button", path: "/experiments/switch-button", category: "controls", Component: lazy(() => import("./switch-button/SwitchButton")) },
  { name: "Github Heatmap", path: "/experiments/github-heatmap", category: "miscellaneous", Component: lazy(() => import("./github-heatmap/GitHubContributionHeatmap")) },
  { name: "Keyboard", path: "/experiments/keyboard", category: "skeuomorphism", Component: lazy(() => import("./keyboard/Keyboard")) },
  { name: "Retro Recorder", path: "/experiments/retro-recorder", category: "skeuomorphism", Component: lazy(() => import("./retro-recorder/RetroRecorder")) },
  { name: "Comparison Slider", path: "/experiments/comparison-slider", category: "inputs", Component: lazy(() => import("./comparison-slider/ComparisonSlider")) },
  { name: "Pixel Button", path: "/experiments/pixel-button", category: "controls", Component: lazy(() => import("./pixel-button/PixelWaveButton")) },
  { name: "Copy Component", path: "/experiments/copy-component", category: "controls", Component: lazy(() => import("./copy-component/CopyComponent")) },
  { name: "Glow Button", path: "/experiments/glow-button", category: "controls", Component: lazy(() => import("./glow-button/GlowButton")) },
  { name: "GitHub Star Button", path: "/experiments/github-star-button", category: "controls", Component: lazy(() => import("./github-star-button/GitHubStarButton")) },
  { name: "Location Tracking", path: "/experiments/location-tracking", category: "miscellaneous", Component: lazy(() => import("./location-tracking/LocationTracking")) },
  { name: "Retro Skeuomo", path: "/experiments/retro-skeuomo", category: "skeuomorphism", Component: lazy(() => import("./retro-skeuomo/RetroSkeuomo")) },
  { name: "Submit Button", path: "/experiments/submit-button", category: "controls", Component: lazy(() => import("./submit-button/SubmitButton")) },
  { name: "Prismatic Glow Button", path: "/experiments/prismatic-glow-button", category: "controls", Component: lazy(() => import("./prismatic-glow-button/PrismaticGlowButton")) },
  { name: "Morphing Music Button", path: "/experiments/morphing-music-button", category: "controls", Component: lazy(() => import("./morphing-music-button/MorphingMusicButton")) },
  { name: "Hover Reveal Card", path: "/experiments/hover-reveal-card", category: "cards", Component: lazy(() => import("./hover-reveal-card/HoverRevealCardDemo")) },
  { name: "Refractive Card Carousel", path: "/experiments/refractive-card-carousel", category: "animations", Component: lazy(() => import("./refractive-card-carousel/RefractiveCardCarousel")) },
  { name: "Photo Box", path: "/experiments/photo-box", category: "skeuomorphism", Component: lazy(() => import("./photo-box/PhotoBox")) },
  { name: "Perspective Card Stack", path: "/experiments/perspective-card-stack", category: "cards", Component: lazy(() => import("./perspective-card-stack/PerspectiveCardStack")) },
  { name: "Stamp Gallery", path: "/experiments/stamp-gallery", category: "cards", Component: lazy(() => import("./stamp-gallery/StampGallery")) },
  { name: "Tideline Cloth Poster", path: "/experiments/red-cloth-poster", category: "animations", Component: lazy(() => import("./red-cloth-poster/RedClothPoster")) },
  { name: "Tear-Off Boarding Pass", path: "/experiments/tear-off-boarding-pass", category: "cards", Component: lazy(() => import("./tear-off-boarding-pass/TearOffBoardingPass")) },
  { name: "Contact Highlight Card", path: "/experiments/contact-highlight-card", category: "cards", Component: lazy(() => import("./contact-highlight-card/ContactHighlightCard")) },
  { name: "Archive Folder Stack", path: "/experiments/archive-folder-stack", category: "cards", Component: lazy(() => import("./archive-folder-stack/ArchiveFolderStack")) },
] satisfies {
  name: string;
  path: string;
  category: ExperimentCategory;
  Component: ReturnType<typeof lazy>;
}[];
