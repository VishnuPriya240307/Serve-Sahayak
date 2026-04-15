const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const schemes = [
  // Student
  { name: 'National Merit Scholarship', description: 'Financial support for meritorious students from low-income families.', income_limit: 250000, eligible_category: 'All', required_documents: 'Income Certificate, Marksheet, Aadhaar', benefits: '₹12,000 per year', life_event: 'Student' },
  { name: 'Post Matric Scholarship for Minorities', description: 'Scholarship to encourage higher education among minority communities.', income_limit: 200000, eligible_category: 'Minority', required_documents: 'Aadhaar, Bank Passbook, Fee Receipt', benefits: 'Admission and tuition fee coverage', life_event: 'Student' },
  { name: 'Prime Minister Vidyalakshmi Karyakram', description: 'Education loan portal for students seeking higher education.', income_limit: 500000, eligible_category: 'All', required_documents: 'Admission Letter, PAN, Aadhaar', benefits: 'Education loan up to ₹7.5 Lakhs without collateral', life_event: 'Student' },
  { name: 'Begum Hazrat Mahal National Scholarship', description: 'Scholarship for meritorious girls belonging to minority communities.', income_limit: 200000, eligible_category: 'Minority', required_documents: 'Marksheet, Income Certificate, Aadhaar', benefits: '₹5,000 to ₹6,000 yearly', life_event: 'Student' },
  { name: 'Kishore Vaigyanik Protsahan Yojana (KVPY)', description: 'Fellowship program to encourage students to take up research careers.', income_limit: 1000000, eligible_category: 'Science Student', required_documents: 'School ID, Marksheets', benefits: 'Monthly fellowship of ₹5,000 - ₹7,000', life_event: 'Student' },

  // Farmer Support
  { name: 'PM Kisan Samman Nidhi', description: 'Income support of ₹6,000 per year to all landholding farmer families.', income_limit: 1000000, eligible_category: 'Farmer', required_documents: 'Aadhaar, Land Record, Bank Details', benefits: '₹6,000 per year', life_event: 'Farmer Support' },
  { name: 'Pradhan Mantri Fasal Bima Yojana', description: 'Crop insurance scheme for farmers against natural calamities.', income_limit: 1000000, eligible_category: 'Farmer', required_documents: 'Sowing Certificate, Land Record, Aadhaar', benefits: 'Crop insurance cover', life_event: 'Farmer Support' },
  { name: 'Kisan Credit Card (KCC)', description: 'Credit framework to provide timely credit to farmers.', income_limit: 500000, eligible_category: 'Farmer', required_documents: 'Land Record, Voter ID, Aadhaar', benefits: 'Short term loan up to ₹3 Lakhs at subsidized interest', life_event: 'Farmer Support' },
  { name: 'PM Kusum Yojana', description: 'Financial support for installing solar pumps and grid-connected solar power plants.', income_limit: 1500000, eligible_category: 'Farmer', required_documents: 'Aadhaar, Land Record, Bank Passbook', benefits: '60% subsidy on solar pumps', life_event: 'Farmer Support' },
  { name: 'Paramparagat Krishi Vikas Yojana', description: 'Promotes organic farming among farmers.', income_limit: 1000000, eligible_category: 'Farmer', required_documents: 'Aadhaar, Land Record', benefits: 'Financial aid of ₹50,000/ha for organic farming', life_event: 'Farmer Support' },

  // Women Empowerment
  { name: 'Mudra Scheme for Women', description: 'Provides loans up to ₹10 lakhs to women entrepreneurs.', income_limit: 500000, eligible_category: 'Women Entrepreneur', required_documents: 'Aadhaar, Business Plan, PAN', benefits: 'Loan up to ₹10 Lakhs', life_event: 'Women Empowerment' },
  { name: 'Beti Bachao Beti Padhao', description: 'Promotes education and welfare of the girl child.', income_limit: 800000, eligible_category: 'Girl Child', required_documents: 'Birth Certificate, Aadhaar, Bank Details', benefits: 'Awareness and financial incentives via Sukanya Samriddhi', life_event: 'Women Empowerment' },
  { name: 'Sukanya Samriddhi Yojana', description: 'A savings scheme targeted at the parents of girl children.', income_limit: 1500000, eligible_category: 'Girl Child', required_documents: 'Birth Certificate, Parents Aadhaar', benefits: 'High interest savings account for girl child', life_event: 'Women Empowerment' },
  { name: 'Mahila Samman Savings Certificate', description: 'One-time new small savings scheme for women and girls.', income_limit: 2000000, eligible_category: 'Women', required_documents: 'Aadhaar, PAN', benefits: '7.5% fixed interest for 2 years', life_event: 'Women Empowerment' },
  { name: 'Ujjwala Yojana', description: 'Provides LPG connections to women from BPL families.', income_limit: 150000, eligible_category: 'BPL Women', required_documents: 'Ration Card, Aadhaar, BPL Certificate', benefits: 'Free LPG Connection', life_event: 'Women Empowerment' },

  // Starting a Business
  { name: 'Stand-Up India Scheme', description: 'Facilitates bank loans between 10 lakh and 1 Crore to SC/ST and women entrepreneurs.', income_limit: 2000000, eligible_category: 'SC/ST/Women', required_documents: 'Caste Certificate, Business Plan/Project Report, Aadhaar', benefits: 'Loan up to ₹1 Crore', life_event: 'Starting a Business' },
  { name: 'Prime Minister Employment Generation Programme (PMEGP)', description: 'Credit-linked subsidy programme aiming to generate employment opportunities.', income_limit: 1000000, eligible_category: 'Unemployed Youth', required_documents: 'Project Report, Aadhaar, Education Certificate', benefits: 'Up to 35% subsidy on project cost', life_event: 'Starting a Business' },
  { name: 'Startup India Seed Fund', description: 'Provides financial assistance to startups for proof of concept.', income_limit: 0, eligible_category: 'DPIIT recognized Startup', required_documents: 'Startup Recognition Certificate, Pitch Deck', benefits: 'Up to ₹50 Lakhs seed funding', life_event: 'Starting a Business' },
  { name: 'Credit Guarantee Fund Trust for Micro and Small Enterprises', description: 'Collateral free loan scheme for MSEs.', income_limit: 0, eligible_category: 'MSEs', required_documents: 'Udyam Registration, Financial Projections', benefits: 'Credit guarantee up to ₹2 Crores', life_event: 'Starting a Business' },
  { name: 'Coir Udyami Yojana', description: 'Credit-linked subsidy scheme for setting up of coir units.', income_limit: 1000000, eligible_category: 'All', required_documents: 'Aadhaar, Project Profile', benefits: '40% subsidy on project cost', life_event: 'Starting a Business' },

  // Senior Citizen
  { name: 'Pradhan Mantri Vaya Vandana Yojana', description: 'Pension scheme exclusively for senior citizens aged 60 years and above.', income_limit: 2000000, eligible_category: 'Senior Citizen', required_documents: 'Age Proof, Aadhaar, Bank Details', benefits: 'Assured return of 7.4% p.a.', life_event: 'Senior Citizen' },
  { name: 'Senior Citizens Savings Scheme (SCSS)', description: 'A government-backed savings scheme designed for individuals aged 60 and above.', income_limit: 3000000, eligible_category: 'Senior Citizen', required_documents: 'Age Proof, PAN, Aadhaar', benefits: '8.2% interest rate', life_event: 'Senior Citizen' },
  { name: 'Indira Gandhi National Old Age Pension Scheme', description: 'Monthly pension to persons aged 60 years or above from BPL families.', income_limit: 100000, eligible_category: 'BPL Senior Citizen', required_documents: 'Age Proof, BPL Certificate, Aadhaar', benefits: '₹200-₹500 per month pension', life_event: 'Senior Citizen' },
  { name: 'Rashtriya Vayoshri Yojana', description: 'Provides physical aids and assisted-living devices for senior citizens belonging to BPL category.', income_limit: 100000, eligible_category: 'BPL Senior Citizen', required_documents: 'Medical Certificate, BPL Certificate, Aadhaar', benefits: 'Free assisted-living devices (Wheelchairs, hearing aids)', life_event: 'Senior Citizen' },
  { name: 'Varishtha Pension Bima Yojana', description: 'Pension scheme providing income security for senior citizens.', income_limit: 1500000, eligible_category: 'Senior Citizen', required_documents: 'Aadhaar, Age Proof', benefits: 'Assured 9% return for 10 years', life_event: 'Senior Citizen' },

  // Healthcare
  { name: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana', description: 'Health insurance scheme covering up to ₹5 lakhs per family per year.', income_limit: 200000, eligible_category: 'Low Income / BPL', required_documents: 'Ration Card, Aadhaar', benefits: '₹5 Lakhs health insurance cover', life_event: 'Healthcare' },
  { name: 'Pradhan Mantri Suraksha Bima Yojana', description: 'Accident insurance scheme offering accidental death and disability cover.', income_limit: 500000, eligible_category: 'All', required_documents: 'Bank Account, Aadhaar', benefits: 'Accidental cover of ₹2 Lakhs for ₹20/year', life_event: 'Healthcare' },
  { name: 'Pradhan Mantri Jeevan Jyoti Bima Yojana', description: 'Life insurance scheme available to people between 18 and 50 years of age.', income_limit: 500000, eligible_category: 'All', required_documents: 'Bank Account, Aadhaar', benefits: 'Life cover of ₹2 Lakhs for ₹436/year', life_event: 'Healthcare' },
  { name: 'Awaz Health Insurance Scheme', description: 'Health insurance scheme for migrant workers.', income_limit: 250000, eligible_category: 'Migrant Worker', required_documents: 'Employment Proof, Aadhaar', benefits: '₹15,000 health cover and ₹2 Lakhs accidental cover', life_event: 'Healthcare' },
  { name: 'Employees State Insurance Scheme (ESIC)', description: 'Integrated social security system tailored to provide socio-economic protection to workers.', income_limit: 252000, eligible_category: 'Employee', required_documents: 'Employer ID, Aadhaar', benefits: 'Comprehensive medical care to workers and dependents', life_event: 'Healthcare' },

  // Housing
  { name: 'Pradhan Mantri Awas Yojana (Urban)', description: 'Housing for all in urban areas.', income_limit: 300000, eligible_category: 'EWS/LIG/MIG', required_documents: 'Income Certificate, Aadhaar, Bank Details', benefits: 'Interest subsidy up to ₹2.67 Lakhs on home loans', life_event: 'Housing' },
  { name: 'Pradhan Mantri Awas Yojana (Gramin)', description: 'Financial assistance to rural poor for constructing a pucca house.', income_limit: 150000, eligible_category: 'Rural BPL', required_documents: 'BPL Certificate, Aadhaar, Land documents', benefits: 'Financial aid of ₹1.2 Lakhs', life_event: 'Housing' },
  { name: 'Credit-Linked Subsidy Scheme (CLSS)', description: 'Interest subsidy for affordable housing under PMAY.', income_limit: 1800000, eligible_category: 'MIG', required_documents: 'Income Proof, Aadhaar', benefits: 'Subsidy on home loan interest rates', life_event: 'Housing' },
  { name: 'RAJIV AWAS YOJANA (RAY)', description: 'Slum free India scheme.', income_limit: 200000, eligible_category: 'Slum Dwellers', required_documents: 'Aadhaar, Domicile Certificate', benefits: 'Affordable housing units', life_event: 'Housing' },
  { name: 'DDA Housing Scheme', description: 'Affordable housing scheme by Delhi Development Authority.', income_limit: 500000, eligible_category: 'Delhi Residents', required_documents: 'PAN, Aadhaar, Income Proof', benefits: 'Allotment of affordable flats', life_event: 'Housing' },

  // Job Seeker
  { name: 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)', description: 'Guarantees 100 days of wage employment in a financial year to rural households.', income_limit: 200000, eligible_category: 'Rural Unemployed', required_documents: 'Job Card, Aadhaar, Bank Passbook', benefits: '100 days assured employment', life_event: 'Job Seeker' },
  { name: 'Deen Dayal Upadhyaya Grameen Kaushalya Yojana', description: 'Placement linked skill development program for rural youth.', income_limit: 250000, eligible_category: 'Rural Youth', required_documents: 'Aadhaar, Education Certificate', benefits: 'Free skill training and placement assistance', life_event: 'Job Seeker' },
  { name: 'Pradhan Mantri Kaushal Vikas Yojana', description: 'Skill certification scheme aiming to enable a large number of Indian youth to take up industry-relevant skill training.', income_limit: 500000, eligible_category: 'Youth', required_documents: 'Aadhaar, Bank Details', benefits: 'Free skill training and certification', life_event: 'Job Seeker' },
  { name: 'National Apprenticeship Promotion Scheme', description: 'Financial support to establishments undertaking apprenticeship programs.', income_limit: 0, eligible_category: 'Job Seeker', required_documents: 'Aadhaar, Education Marks', benefits: 'Stipend support up to ₹1500/month during training', life_event: 'Job Seeker' },
  { name: 'Garib Kalyan Rojgar Abhiyaan', description: 'Employment and livelihood campaign for returnee migrant workers.', income_limit: 150000, eligible_category: 'Migrant Worker', required_documents: 'Aadhaar, Domicile', benefits: 'Job opportunities in public works', life_event: 'Job Seeker' },

  // Disability Support
  { name: 'Deendayal Disabled Rehabilitation Scheme', description: 'Provides financial assistance to NGOs working for disabled persons.', income_limit: 0, eligible_category: 'Differently Abled NGOs', required_documents: 'NGO Registration, Proposal', benefits: 'Grant for running rehabilitation centers', life_event: 'Disability Support' },
  { name: 'Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances (ADIP)', description: 'Grants in aid to support disabled persons in purchasing aids and appliances.', income_limit: 240000, eligible_category: 'Differently Abled', required_documents: 'Disability Certificate, Income Certificate', benefits: 'Free or subsidized aids and appliances', life_event: 'Disability Support' },
  { name: 'Swavalamban Health Insurance Scheme for PwD', description: 'Affordable health insurance to Persons with Disabilities.', income_limit: 300000, eligible_category: 'Differently Abled', required_documents: 'Disability Certificate, Aadhaar', benefits: 'Health insurance cover of ₹2 Lakhs', life_event: 'Disability Support' },
  { name: 'Indira Gandhi National Disability Pension Scheme', description: 'Monthly pension to persons with severe or multiple disabilities from BPL families.', income_limit: 100000, eligible_category: 'BPL Differently Abled', required_documents: 'Disability Certificate, BPL Card', benefits: '₹300 per month pension', life_event: 'Disability Support' },
  { name: 'National Handicapped Finance and Development Corporation Loan', description: 'Concessional credit to PwDs for setting up self-employment ventures.', income_limit: 3000000, eligible_category: 'Differently Abled', required_documents: 'Disability Certificate, Business Plan', benefits: 'Loans at 4%-8% interest rate', life_event: 'Disability Support' },

  // Marriage Assistance
  { name: 'Thalikku Thangam Thittam (Marriage Assistance Scheme)', description: 'Financial assistance and gold for the marriage of daughters and poor widows.', income_limit: 72000, eligible_category: 'BPL Family', required_documents: 'Income Certificate, Aadhaar, Age Proof', benefits: '₹25,000 - ₹50,000 financial aid + Gold coin', life_event: 'Marriage Assistance' },
  { name: 'Shaadi Shagun Scheme', description: 'Financial support for minority girls completing graduation before marriage.', income_limit: 200000, eligible_category: 'Minority Girl', required_documents: 'Degree Certificate, Aadhaar', benefits: '₹51,000 shagun on marriage', life_event: 'Marriage Assistance' },
  { name: 'Mukhyamantri Kanya Vivaah Yojana', description: 'Financial assistance for the marriage of girls from poor families.', income_limit: 100000, eligible_category: 'BPL Family', required_documents: 'BPL Card, Aadhaar, Age Proof', benefits: '₹51,000 financial assistance', life_event: 'Marriage Assistance' },
  { name: 'Rupashree Prakalpa', description: 'One-time financial grant given to families of women with an annual family income of less than ₹1.5 lakh for their marriage.', income_limit: 150000, eligible_category: 'BPL Women', required_documents: 'Income Certificate, Aadhaar', benefits: '₹25,000 one-time grant', life_event: 'Marriage Assistance' },
  { name: 'Dr. Ambedkar Scheme for Social Integration through Inter-Caste Marriages', description: 'Incentive for inter-caste marriages to promote social integration.', income_limit: 500000, eligible_category: 'Inter-caste couples', required_documents: 'Marriage Certificate, Caste Certificate', benefits: '₹2.5 Lakhs financial incentive', life_event: 'Marriage Assistance' }
];

async function main() {
  console.log('Seeding Database...');
  
  // Clear existing data iteratively (to handle relations)
  await prisma.application.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.scheme.deleteMany({});
  await prisma.user.deleteMany({});

  for (const scheme of schemes) {
    await prisma.scheme.create({
      data: scheme
    });
  }

  console.log('Seeded 50 schemes across 10 life events.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
