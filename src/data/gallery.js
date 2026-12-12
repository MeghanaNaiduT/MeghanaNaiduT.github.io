/* ==========================================================================
   GALLERY DATA
   --------------------------------------------------------------------------
   Each entry is one polaroid on the horizontal strip. Add a photo by copying
   a block. The strip, the labels and the counter adapt by themselves
   (it looks best with 8 to 16 photos).

   image      any photo, in any shape. The polaroid shows a square crop; clicking
              it opens the photo in its original ratio, bigger. Import it, e.g.
              import shot from "../assets/gallery/hackathon.jpg";
   caption    the handwritten line under the photo (keep it short)
   ========================================================================== */

/* ==========================================================================
   GALLERY DATA
   ========================================================================== */
import p1 from "../assets/gallery/p1-hon.jpg";
import p2 from "../assets/gallery/p2-libraryDay.jpeg";
import p3 from "../assets/gallery/p3-sportsDay.jpg";
import p4 from "../assets/gallery/p4-sportsMedals.jpg";
import p5 from "../assets/gallery/p5-newspapersCsr.jpg";
import p6 from "../assets/gallery/p6-rajyapuraskar.jpeg";
import p7 from "../assets/gallery/p7-ieee.jpeg";
import p8 from "../assets/gallery/p8-businessPitch.jpeg";
import p9 from "../assets/gallery/p9-rahi.jpg";
import p10 from "../assets/gallery/p10-iot.jpeg";
import p11 from "../assets/gallery/p11-newspaperCsr.jpg";
import p12 from "../assets/gallery/p12-vitaura.jpg";
import p13 from "../assets/gallery/p13-bbClub.jpg";
import p14 from "../assets/gallery/p14-hackAp.jpg";
import p15 from "../assets/gallery/p15-corporateBday.JPG";
import p16 from "../assets/gallery/p16-VLaunch.jpeg";
import p17 from "../assets/gallery/p17-halloween.jpg";
import p18 from "../assets/gallery/p18-duolingo.jpg";
import p19 from "../assets/gallery/p19-hackap.jpg";
import p115 from "../assets/gallery/p115-library.jpeg";
import p165 from "../assets/gallery/p165-iot.jpg";

export const GALLERY_INTRO =
    "From hackathons and club initiatives to corporate experiences and memorable moments in between - a glimpse into the experiences, people and places that have shaped my journey.";

export const GALLERY = [
    { id: "g1", image: p1, caption: "Day One at Honeywell" },
    { id: "g2", image: p2, caption: "National Librarian Day" },
    { id: "g3", image: p3, caption: "Sports Day Spirit" },
    { id: "g4", image: p4, caption: "Sports Achievements" },
    { id: "g5", image: p5, caption: "Paper bags for a cause" },
    { id: "g6", image: p6, caption: "Rajya Puraskar, 2019" },
    { id: "g7", image: p7, caption: "Hosting IEEE WIE" },
    { id: "g8", image: p8, caption: "Business Pitch Winner" },
    { id: "g9", image: p9, caption: "Giving back with RAHI" },
    { id: "g10", image: p10, caption: "Tinkering with IoT" },
    { id: "g11", image: p11, caption: "CSR @ Honeywell" },
    { id: "g12", image: p12, caption: "VIT Aura, 1st place" },
    { id: "g13", image: p13, caption: "Founding Book Buzz Club" },
    { id: "g14", image: p14, caption: "Showcase at HackAP" },
    { id: "g15", image: p15, caption: "Corporate Celebration" },
    { id: "g16", image: p16, caption: "VLaunch Special Mentions" },
    { id: "g17", image: p17, caption: "Organizing campus Halloween" },
    { id: "g18", image: p18, caption: "French Learning Milestone" },
    { id: "g19", image: p19, caption: "HackAP,Top 5 Finish" },
    { id: "g20", image: p115, caption: "Library Event" },
    { id: "g21", image: p165, caption: "IoT Project on display" }
];
