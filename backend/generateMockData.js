const fs = require('fs');

const firstNamesMale = ['Aarav', 'Vihaan', 'Vivaan', 'Ananya', 'Diya', 'Advik', 'Kabir', 'Ansh', 'Aryan', 'Dhruv'];
const firstNamesFemale = ['Saanvi', 'Aanya', 'Aadhya', 'Aaradhya', 'Ananya', 'Pari', 'Kavya', 'Neha', 'Riya', 'Pooja'];
const lastNames = ['Sharma', 'Verma', 'Gupta', 'Patel', 'Singh', 'Kumar', 'Reddy', 'Rao', 'Das', 'Joshi'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad'];
const education = ['B.Tech', 'M.Tech', 'MBA', 'B.Sc', 'M.Sc', 'B.Com', 'MBBS', 'CA'];
const companies = ['TCS', 'Infosys', 'Wipro', 'Google', 'Microsoft', 'Amazon', 'Reliance', 'HDFC', 'StartUp Inc.'];
const designations = ['Software Engineer', 'Product Manager', 'Data Scientist', 'Business Analyst', 'Consultant', 'Doctor', 'Entrepreneur'];
const maritalStatuses = ['Never Married', 'Divorced', 'Widowed'];
const castes = ['Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Any'];
const religions = ['Hindu', 'Muslim', 'Christian', 'Sikh', 'Jain'];
const booleanAnswers = ['Yes', 'No', 'Maybe'];
const languagesOptions = [['English', 'Hindi'], ['English', 'Telugu'], ['English', 'Tamil'], ['English', 'Marathi'], ['English', 'Hindi', 'Gujarati']];
const dietOptions = ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Jain', 'Vegan'];
const manglikOptions = ['Yes', 'No', 'Partial'];
const gotras = ['Kashyap', 'Bharadwaj', 'Vatsa', 'Garg', 'Kaushal', 'Shandilya', 'Unknown'];
const familyTypes = ['Nuclear', 'Joint'];
const familyValues = ['Traditional', 'Moderate', 'Liberal'];
const smokingOptions = ['No', 'Occasionally', 'Yes'];
const drinkingOptions = ['No', 'Socially', 'Yes'];

const generateProfiles = (count) => {
  const profiles = [];
  for (let i = 1; i <= count; i++) {
    const isMale = Math.random() > 0.5;
    const firstNames = isMale ? firstNamesMale : firstNamesFemale;
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const gender = isMale ? 'Male' : 'Female';
    const age = Math.floor(Math.random() * 15) + 22; // 22 to 36
    const currentYear = new Date().getFullYear();
    const dob = new Date(currentYear - age, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split('T')[0];
    const height = (Math.random() * (6.2 - 5.0) + 5.0).toFixed(1) + " ft";
    const incomeRange = Math.floor(Math.random() * 30) + 5; // 5 to 35 LPA
    
    profiles.push({
      id: `CUST_${i.toString().padStart(4, '0')}`,
      firstName,
      lastName,
      gender,
      dob,
      age,
      country: 'India',
      city: cities[Math.floor(Math.random() * cities.length)],
      height,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
      phone: `+91 ${Math.floor(Math.random() * 9000000000) + 1000000000}`,
      education: education[Math.floor(Math.random() * education.length)],
      income: `${incomeRange} LPA`,
      incomeNum: incomeRange, // For sorting logic
      company: companies[Math.floor(Math.random() * companies.length)],
      designation: designations[Math.floor(Math.random() * designations.length)],
      maritalStatus: maritalStatuses[Math.floor(Math.random() * maritalStatuses.length)],
      languages: languagesOptions[Math.floor(Math.random() * languagesOptions.length)],
      siblings: Math.floor(Math.random() * 3),
      caste: castes[Math.floor(Math.random() * castes.length)],
      religion: religions[Math.floor(Math.random() * religions.length)],
      diet: dietOptions[Math.floor(Math.random() * dietOptions.length)],
      manglik: manglikOptions[Math.floor(Math.random() * manglikOptions.length)],
      gotra: gotras[Math.floor(Math.random() * gotras.length)],
      familyType: familyTypes[Math.floor(Math.random() * familyTypes.length)],
      familyValues: familyValues[Math.floor(Math.random() * familyValues.length)],
      smoking: smokingOptions[Math.floor(Math.random() * smokingOptions.length)],
      drinking: drinkingOptions[Math.floor(Math.random() * drinkingOptions.length)],
      wantKids: booleanAnswers[Math.floor(Math.random() * booleanAnswers.length)],
      relocate: booleanAnswers[Math.floor(Math.random() * booleanAnswers.length)],
      pets: booleanAnswers[Math.floor(Math.random() * booleanAnswers.length)],
      statusTag: ['Active', 'On Hold', 'Matched', 'Contacted'][Math.floor(Math.random() * 4)],
      notes: "Initial consultation completed. Looking for a compatible partner."
    });
  }
  return profiles;
};

const matchmakers = [
  {
    id: "MM_001",
    username: "admin",
    password: "password123", // mock auth
    name: "TDC Lead Matchmaker",
    assignedCustomers: [] // Will be populated
  }
];

const profiles = generateProfiles(150);

// Assign some profiles to the matchmaker
matchmakers[0].assignedCustomers = profiles.slice(0, 50).map(p => p.id);

fs.writeFileSync('profiles.json', JSON.stringify(profiles, null, 2));
fs.writeFileSync('matchmakers.json', JSON.stringify(matchmakers, null, 2));
console.log('Generated mock data successfully.');
