// Copyright: https://github.com/ArturT/shelly-scripts
// Docs: https://shelly-api-docs.shelly.cloud/gen2/Devices/Gen3/ShellyPlugSG3

// RGB (0-255)
let COLORS_255 = {
  BLACK: [0, 0, 0],
  BLUE: [0, 255, 255],
  RED: [255, 0, 0],
  ORANGE: [255, 50, 0],
  LIGHT_GREEN: [0, 255, 50],
  DARK_GREEN: [0, 255, 0]
};

// convert RGB (0-255) to RGB (0-100) that is expected by Shelly
function getConvertedColor(colorName) {
  let c255 = COLORS_255[colorName];
  return [
    Math.round((c255[0] / 255) * 100),
    Math.round((c255[1] / 255) * 100),
    Math.round((c255[2] / 255) * 100)
  ];
}

// Public holidays in Poland with a fixed date: [month, day]
let FIXED_HOLIDAYS = [
  [1, 1],   // New Year's Day
  [1, 6],   // Epiphany
  [5, 1],   // Labour Day
  [5, 3],   // Constitution Day
  [8, 15],  // Assumption of Mary
  [11, 1],  // All Saints' Day
  [11, 11], // Independence Day
  [12, 24], // Christmas Eve
  [12, 25], // Christmas Day
  [12, 26]  // Second Day of Christmas
];

// Public holidays in Poland that move with Easter: days after Easter Sunday
let EASTER_OFFSETS = [
  0,  // Easter Sunday
  1,  // Easter Monday
  49, // Pentecost
  60  // Corpus Christi
];

// Easter Sunday as a day counted from March 1 (March 31 = 31, April 1 = 32)
// Anonymous Gregorian algorithm, valid for any year
function getEasterMarchDay(year) {
  let a = year % 19;
  let b = Math.floor(year / 100);
  let c = year % 100;
  let d = Math.floor(b / 4);
  let e = b % 4;
  let f = Math.floor((b + 8) / 25);
  let g = Math.floor((b - f + 1) / 3);
  let h = (19 * a + b - d - g + 15) % 30;
  let i = Math.floor(c / 4);
  let k = c % 4;
  let l = (32 + 2 * e + 2 * i - h - k) % 7;
  let m = Math.floor((a + 11 * h + 22 * l) / 451);
  return h + l - 7 * m + 22;
}

function isPublicHoliday(year, month, dayOfMonth) {
  for (let i = 0; i < FIXED_HOLIDAYS.length; i++) {
    if (FIXED_HOLIDAYS[i][0] === month && FIXED_HOLIDAYS[i][1] === dayOfMonth) return true;
  }

  // movable holidays are always between March and June
  if (month < 3 || month > 6) return false;

  let daysBeforeMonth = [0, 31, 61, 92]; // March, April, May, June
  let marchDay = daysBeforeMonth[month - 3] + dayOfMonth;
  let daysAfterEaster = marchDay - getEasterMarchDay(year);
  for (let i = 0; i < EASTER_OFFSETS.length; i++) {
    if (EASTER_OFFSETS[i] === daysAfterEaster) return true;
  }

  return false;
}

let lastHour = -1;

function updateLed() {
  let now = new Date();
  let hour = now.getHours();

  if (hour === lastHour) {
    return; // skip the led update if we already did it
  }
  print("---");

  let month = now.getMonth() + 1;
  let day = now.getDay();
  let isWeekend = (day === 0 || day === 6);
  let isHoliday = isPublicHoliday(now.getFullYear(), month, now.getDate());
  let isSummer = (month >= 4 && month <= 9);

  let colorName = "BLUE"; // default for night tariff

  if (isSummer) {
    if (isWeekend || isHoliday) {
      print(isWeekend ? "Summer weekend." : "Summer public holiday.");
      if (hour >= 7 && hour < 9) colorName = "LIGHT_GREEN";
      else if (hour >= 9 && hour < 17) colorName = "DARK_GREEN";
      else if (hour >= 17 && hour < 21) colorName = "LIGHT_GREEN";
    } else {
      print("Summer workday.");
      if (hour >= 7 && hour < 9) colorName = "RED";
      else if (hour >= 9 && hour < 17) colorName = "LIGHT_GREEN";
      else if (hour >= 17 && hour < 21) colorName = "RED";
    }
  } else { // Winter
    if (isWeekend || isHoliday) {
      print(isWeekend ? "Winter weekend." : "Winter public holiday.");
      if (hour >= 7 && hour < 10) colorName = "ORANGE";
      else if (hour >= 10 && hour < 15) colorName = "DARK_GREEN";
      else if (hour >= 15 && hour < 21) colorName = "ORANGE";
    } else {
      print("Winter workday.");
      if (hour >= 7 && hour < 10) colorName = "RED";
      else if (hour >= 10 && hour < 15) colorName = "ORANGE";
      else if (hour >= 15 && hour < 21) colorName = "RED";
    }
  }

  let c100 = getConvertedColor(colorName);
  let c255 = COLORS_255[colorName];

  Shelly.call(
    "PLUGS_UI.SetConfig",
    {
      config: {
        leds: {
          mode: "switch", // allow custom LED colors
          colors: {
            "switch:0": {
              on: { rgb: c100, brightness: 100 },
              off: { rgb: c100, brightness: 0 }
            }
          }
        }
      }
    },
    function (result, error_code, error_message) {
      if (error_code !== 0) {
        print("Error:", error_message);
      } else {
        print("Success: LED light's color has been updated to: ", colorName, ' at ', now);
        print("RGB (0-255): [", c255[0], ",", c255[1], ",", c255[2], "] as RGB (0-100): [", c100[0], ",", c100[1], ",", c100[2], "]");
      }
    }
  );

  lastHour = hour;
}


// Intro sequence

let introSequence = ["BLACK", "BLUE", "RED", "ORANGE", "LIGHT_GREEN", "DARK_GREEN", "BLACK"];
let introStep = 0;

function runIntro() {
  if (introStep < introSequence.length) {
    let colorName = introSequence[introStep];
    let c100 = getConvertedColor(colorName);

    print("Intro step", introStep + 1, "-", colorName);

    Shelly.call(
      "PLUGS_UI.SetConfig",
      {
        config: {
          leds: {
            mode: "switch",
            colors: {
              "switch:0": {
                on: { rgb: c100, brightness: 100 },
                off: { rgb: c100, brightness: 100 }
              }
            }
          }
        }
      }
    );

    introStep++;
    Timer.set(3000, false, runIntro);
  } else {
    print("Intro finished. Starting normal tariff operation...");

    updateLed();

    Timer.set(30000, true, updateLed);
  }
}

print("Starting script...");
runIntro();
