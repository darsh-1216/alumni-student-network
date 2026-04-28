// Department Logos Mapping for LDCE
// Using actual images from public/departments_files/ folder
const DEPARTMENT_LOGOS = {
  "Computer Engineering": "/departments_files/8fuYH4Rp61SFsfr36uUNAl0KJea0pgzbrLi2FjYs.png",
  "Information Technology": "/departments_files/7rp2rLSOlpIfAmhOKz2M1f9d9whZ0ANt9fa3ZGOc.png",
  "Mechanical Engineering": "/departments_files/GDn30j7kUBxfsLbAap5Lzf1ZiLSh6WVYN13X5pc1.png",
  "Electrical Engineering": "/departments_files/Gzr9Is0Q1Jhcn9T1qWIIEuHQlloiZEex1wZmxYxu.png",
  "Electronics and Communication Engineering": "/departments_files/2god3Qzhwh8o4PfKq8uSQ8NnXPm8rs1WxaDaycPs.png",
  "Civil Engineering": "/departments_files/AFkZzoixGdAKMC1cktjl49qdGfwGezBSU6vALnST.png",
  "Chemical Engineering": "/departments_files/Ee1riWaNdFrOho2bci1Y6xfnYiKETrgcP7hvmxVg.png",
  "Instrumentation and Control Engineering": "/departments_files/Gzr9Is0Q1Jhcn9T1qWIIEuHQlloiZEex1wZmxYxu.png",
  "Instrumentation  and Control Engineering Department (NBA ACCREDITED 2021-2027)": "/departments_files/Gzr9Is0Q1Jhcn9T1qWIIEuHQlloiZEex1wZmxYxu.png",
  "Applied Mechanics": "/departments_files/GDn30j7kUBxfsLbAap5Lzf1ZiLSh6WVYN13X5pc1.png",
  "Plastic Technology": "/departments_files/ApHxTZ5Ag5hejDcDuSkABotB9yyUCwtchoZKxWfq.png",
  "Textile Technology": "/departments_files/AFkZzoixGdAKMC1cktjl49qdGfwGezBSU6vALnST.png",
  "Environmental Engineering": "/departments_files/Ee1riWaNdFrOho2bci1Y6xfnYiKETrgcP7hvmxVg.png",
  "Environment Engineering": "/departments_files/Ee1riWaNdFrOho2bci1Y6xfnYiKETrgcP7hvmxVg.png",
  "Biomedical Engineering": "/departments_files/2god3Qzhwh8o4PfKq8uSQ8NnXPm8rs1WxaDaycPs.png",
  "Artificial Intelligence and Machine Learning": "/departments_files/8fuYH4Rp61SFsfr36uUNAl0KJea0pgzbrLi2FjYs.png",
  "Robotics and Automation": "/departments_files/7rp2rLSOlpIfAmhOKz2M1f9d9whZ0ANt9fa3ZGOc.png",
  "Automobile Engineering": "/departments_files/GDn30j7kUBxfsLbAap5Lzf1ZiLSh6WVYN13X5pc1.png",
  "Rubber Technology": "/departments_files/ApHxTZ5Ag5hejDcDuSkABotB9yyUCwtchoZKxWfq.png",

  "default": "/departments_files/Gzr9Is0Q1Jhcn9T1qWIIEuHQlloiZEex1wZmxYxu.png"
};

/**
 * Get the logo path for a given department
 * @param {string} department - The department name
 * @returns {string} - The path to the logo image
 */
export const getDepartmentLogo = (department) => {
  // Handle undefined or null department
  if (!department || typeof department !== 'string') {
    return DEPARTMENT_LOGOS.default;
  }

  // Try to find exact match
  if (DEPARTMENT_LOGOS[department]) {
    return DEPARTMENT_LOGOS[department];
  }
  
  // Handle PG departments by mapping them to their UG parent logo if possible
  if (department.includes("Computer") || department.includes("AI") || department.includes("Machine Learning") || department.includes("Robotics")) 
    return DEPARTMENT_LOGOS["Computer Engineering"];
  if (department.includes("Civil") || department.includes("Structural") || department.includes("Geotechnical") || department.includes("Transportation") || department.includes("Water")) 
    return DEPARTMENT_LOGOS["Civil Engineering"];
  if (department.includes("Mechanical") || department.includes("CAD/CAM") || department.includes("Engines") || department.includes("Cryogenic") || department.includes("Vehicle")) 
    return DEPARTMENT_LOGOS["Mechanical Engineering"];
  if (department.includes("Electrical")) 
    return DEPARTMENT_LOGOS["Electrical Engineering"];
  if (department.includes("Communication") || department.includes("VLSI") || department.includes("Electronics")) 
    return DEPARTMENT_LOGOS["Electronics and Communication Engineering"];
  if (department.includes("Environmental")) 
    return DEPARTMENT_LOGOS["Environmental Engineering"];
  if (department.includes("Instrumentation")) 
    return DEPARTMENT_LOGOS["Instrumentation and Control Engineering"];
  if (department.includes("Chemical")) 
    return DEPARTMENT_LOGOS["Chemical Engineering"];
  if (department.includes("Information") || department.includes("I.T") || department.includes("IT")) 
    return DEPARTMENT_LOGOS["Information Technology"];
  
  return DEPARTMENT_LOGOS.default;
};

export default DEPARTMENT_LOGOS;
