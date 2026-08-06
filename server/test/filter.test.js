const assert = require("assert");
const {filteredListings, checkHostPreferences, checkUserPreferences} = require("../services/filter");

describe("checkHostPreferences Tests", () => {
  const hostPreferencesTemplate = {
    "preferences": {
      "host": {
        "ageRange": [
          18,
          40
        ],
        "genderPreference": "Any",
        "languages": [],
        "minRating": 1,
        "weight": {
          "gender": "required",
          "ageRange": "required",
          "minRating": "required",
          "language": "required"
        }
      },
      "guest": {
        "ageRange": [
          18,
          40
        ],
        "genderPreference": "Female",
        "languages": [
          "English"
        ],
        "minRating": 1,
        "minStayDays": 1,
        "weight": {
          "gender": "required",
          "ageRange": "required",
          "minStay": "required",
          "language": "required",
          "minRating": "required",
          "amenities": "required"
        },
        amenities: [],
      }
    },
  };

  describe("checkHostPreferences Age Range Tests", () => {
    it("should return true, middle, required", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
    });

    it("should return true, lower, required", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];

      const guestAge = 20;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
    });

    it("should return true, upper, required", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];

      const guestAge = 30;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
    });

    it("should return false, under, required", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];

      const guestAge = 19;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
    });

    it("should return false, over, required", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];

      const guestAge = 31;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
    });

    it("should return true, middle, preferred", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];
      hostPreferencesTemplate.preferences.host.weight.ageRange = "preferred";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
      hostPreferencesTemplate.preferences.host.weight.ageRange = "required";
    });

    it("should return true, over, preferred", () => {
      hostPreferencesTemplate.preferences.host.ageRange = [20, 30];
      hostPreferencesTemplate.preferences.host.weight.ageRange = "preferred";

      const guestAge = 31;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);
      hostPreferencesTemplate.preferences.host.ageRange = [18, 40];
      hostPreferencesTemplate.preferences.host.weight.ageRange = "required";
    });
  })

  describe("checkHostPreferences Gender Tests", () => {
    it("should return true, any, required", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Any";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
    });

    it("should return true, male, required", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Male";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
    });

    it("should return true, female, required", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Female";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Female"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
    });

    it("should return false, mismatch, required", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Female";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
    });

    it("should return true, mismatch, preferred", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Female";
      hostPreferencesTemplate.preferences.host.weight.gender = "preferred";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
      hostPreferencesTemplate.preferences.host.weight.gender = "required";
    });

    it("should return true, any, preferred", () => {
      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
      hostPreferencesTemplate.preferences.host.weight.gender = "preferred";

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.genderPreference = "Any";
      hostPreferencesTemplate.preferences.host.weight.gender = "required";
    });
  })

  describe("checkHostPreferences Languages Tests", () => {
    it("should return true, no selections, required", () => {
      hostPreferencesTemplate.preferences.host.languages = [];

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return true, one match, required", () => {
      hostPreferencesTemplate.preferences.host.languages = ["English"];

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return false, no match, required", () => {
      hostPreferencesTemplate.preferences.host.languages = ["French"];

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return true, multiple, one match, required", () => {
      hostPreferencesTemplate.preferences.host.languages = ["English", "French"];

      const guestAge = 25;
      const guestLanguages = ["English", "Spanish"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return true, multiple, all match, required", () => {
      hostPreferencesTemplate.preferences.host.languages = ["English", "French"];

      const guestAge = 25;
      const guestLanguages = ["English", "French"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return false, multiple, none match, required", () => {
      hostPreferencesTemplate.preferences.host.languages = ["English", "French"];

      const guestAge = 25;
      const guestLanguages = ["German", "Spanish"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);

      hostPreferencesTemplate.preferences.host.languages = [];
    });

    it("should return true, match, preferred", () => {
      hostPreferencesTemplate.preferences.host.languages = ["English"];
      hostPreferencesTemplate.preferences.host.weight.language = "preferred";

      const guestAge = 25;
      const guestLanguages = ["English", "French"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
      hostPreferencesTemplate.preferences.host.weight.language = "required";
    });

    it("should return true, no match, preferred", () => {
      hostPreferencesTemplate.preferences.host.languages = ["German"];
      hostPreferencesTemplate.preferences.host.weight.language = "preferred";

      const guestAge = 25;
      const guestLanguages = ["English", "French"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.languages = [];
      hostPreferencesTemplate.preferences.host.weight.language = "required";
    });
  })

  describe("checkHostPreferences Min Rating Tests", () => {
    it("should return true, over, required", () => {
      hostPreferencesTemplate.preferences.host.minRating = 2.5;

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.minRating = 1;
    });

    it("should return true, equal, required", () => {
      hostPreferencesTemplate.preferences.host.minRating = 2.5;

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 2.5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.minRating = 1;
    });

    it("should return false, under, required", () => {
      hostPreferencesTemplate.preferences.host.minRating = 2.5;

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 2;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), false);

      hostPreferencesTemplate.preferences.host.minRating = 1;
    });

    it("should return true, over, preferred", () => {
      hostPreferencesTemplate.preferences.host.minRating = 2.5;
      hostPreferencesTemplate.preferences.host.weight.minRating = "preferred"

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 5;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.minRating = 1;
      hostPreferencesTemplate.preferences.host.weight.minRating = "required"
    });

    it("should return true, under, preferred", () => {
      hostPreferencesTemplate.preferences.host.minRating = 2.5;
      hostPreferencesTemplate.preferences.host.weight.minRating = "preferred"

      const guestAge = 25;
      const guestLanguages = ["English"]; 
      const guestRating = 1;
      const guestGender = "Male"

      assert.equal(checkHostPreferences(hostPreferencesTemplate, guestAge, guestLanguages, guestRating, guestGender), true);

      hostPreferencesTemplate.preferences.host.minRating = 1;
      hostPreferencesTemplate.preferences.host.weight.minRating = "required"
    });
  })
});


describe("checkUserPreferences Tests", () => {
  const guestPreferenceTemplate = {
    "ageRange": [18, 40],
    "genderPreference": "Any",
    "languages": [],
    "minRating": 1,
    "minStayDays": 1,
    "weight": {
      "gender": "required",
      "ageRange": "required",
      "minStay": "required",
      "language": "required",
      "minRating": "required",
      "amenities": "required"
    },
    "amenities": [],
  };

  const hostTemplate = {
    "dateOfBirth": "2006-01-01",
    "gender": "Male",
    "languages": [
      "English",
      "French"
    ],
    "hostRating": 3.07,
  };

  const listingTemplate = {
    availability: [
      {
        "start": {
          "$date": "2026-09-30T00:00:00.000Z"
        },
        "end": {
          "$date": "2026-10-04T00:00:00.000Z"
        }
      }
    ],
    amenities: []
  };

  describe("checkUserPreferences Age Range Tests", () => {
    it("should return true, middle, required", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      hostTemplate.dateOfBirth = "2001-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return true, upper, required", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      hostTemplate.dateOfBirth = "1996-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return true, lower, required", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      hostTemplate.dateOfBirth = "2006-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return false, over, required", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      hostTemplate.dateOfBirth = "1993-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, false);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return false, under, required", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      hostTemplate.dateOfBirth = "2007-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, false);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return true and 1, middle, preferred", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      guestPreferenceTemplate.weight.ageRange = "preferred";
      hostTemplate.dateOfBirth = "2001-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 1);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.weight.ageRange = "required";
      guestPreferenceTemplate.ageRange = [18, 40];
    });

    it("should return true and 0, over, preferred", () => {
      guestPreferenceTemplate.ageRange = [20, 30];
      guestPreferenceTemplate.weight.ageRange = "preferred";
      hostTemplate.dateOfBirth = "1993-01-01";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.dateOfBirth = "2006-01-01";
      guestPreferenceTemplate.weight.ageRange = "required";
      guestPreferenceTemplate.ageRange = [18, 40];
    });
  });

  describe("checkUserPreferences Gender Tests", () => {
    it("should return true, any, required", () => {
      guestPreferenceTemplate.genderPreference = "Any";
      hostTemplate.gender = "Male";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.genderPreference = "Any";
    });

    it("should return true, match, required", () => {
      guestPreferenceTemplate.genderPreference = "Male";
      hostTemplate.gender = "Male";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.genderPreference = "Any";
    });

    it("should return false, mismatch, required", () => {
      guestPreferenceTemplate.genderPreference = "Male";
      hostTemplate.gender = "Female";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, false);
      assert.equal(result.score, 0);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.genderPreference = "Any";
    });

    it("should return true and 0, any, preferred", () => {
      guestPreferenceTemplate.genderPreference = "Any";
      guestPreferenceTemplate.weight.gender = "preferred";
      hostTemplate.gender = "Female";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.weight.gender = "required";
      guestPreferenceTemplate.genderPreference = "Any";
    });

    it("should return true and 1, match, preferred", () => {
      guestPreferenceTemplate.genderPreference = "Male";
      guestPreferenceTemplate.weight.gender = "preferred";
      hostTemplate.gender = "Male";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 1);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.weight.gender = "required";
      guestPreferenceTemplate.genderPreference = "Any";
    });

    it("should return true and 0, mismatch, preferred", () => {
      guestPreferenceTemplate.genderPreference = "Female";
      guestPreferenceTemplate.weight.gender = "preferred";
      hostTemplate.gender = "Male";

      const result = checkUserPreferences(hostTemplate, listingTemplate, guestPreferenceTemplate);
      assert.equal(result.valid, true);
      assert.equal(result.score, 0);

      hostTemplate.gender = "Male";
      guestPreferenceTemplate.weight.gender = "required";
      guestPreferenceTemplate.genderPreference = "Any";
    });
  });

})
