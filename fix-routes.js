// Script to fix all route files with class-based controllers
const fs = require('fs');
const path = require('path');

const routesDir = path.join(__dirname, 'src', 'routes');

const filesToFix = [
  'death-report.routes.ts',
  'events.routes.ts',
  'enquiry.routes.ts',
  'visitors.routes.ts',
  'vehicles.routes.ts',
  'operation-theatre.routes.ts',
  'gyna.routes.ts',
  'pedia.routes.ts',
  'physiotherapy.routes.ts',
  'notifications.routes.ts'
];

filesToFix.forEach(file => {
  const filePath = path.join(routesDir, file);
  
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Find controller variable name
    const controllerMatch = content.match(/const (\w+) = new/);
    if (controllerMatch) {
      const controllerName = controllerMatch[1];
      
      // Replace all controller method calls with bound versions
      content = content.replace(
        new RegExp(`${controllerName}\\.(\\w+)(?!\\.)`, 'g'),
        `${controllerName}.$1.bind(${controllerName})`
      );
      
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`✓ Fixed ${file}`);
    }
  }
});

console.log('All route files fixed!');
