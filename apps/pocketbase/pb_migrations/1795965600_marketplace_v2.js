migrate((app) => {
  // 1. Enhance categories with description, icon, visible, sort_order
  const categories = app.findCollectionByNameOrId('categories');
  const catFields = [
    new TextField({ name: 'description', max: 500 }),
    new TextField({ name: 'icon', max: 60 }),
    new BoolField({ name: 'visible' }),
    new NumberField({ name: 'sort_order' }),
  ];
  for (const f of catFields) {
    if (!categories.fields.getByName(f.name)) categories.fields.add(f);
  }
  app.save(categories);

  // Set default visibility & descriptions on seeded categories
  const catMeta = {
    'Construction': { icon: 'HardHat', description: 'Civil contractors, structural builds, foundations, and turnkey construction.', sort_order: 1 },
    'Interior design': { icon: 'Sofa', description: 'Residential and commercial interiors, space planning, and custom cabinetry.', sort_order: 2 },
    'Renovation': { icon: 'Hammer', description: 'Complete home remodeling, kitchen & bath upgrades, and structural extensions.', sort_order: 3 },
    'Electrical': { icon: 'Zap', description: 'Wiring, panel upgrades, lighting installation, and safety inspections.', sort_order: 4 },
    'Plumbing': { icon: 'Droplets', description: 'Pipework, fixture installation, leak detection, and drainage systems.', sort_order: 5 },
    'Painting': { icon: 'Paintbrush', description: 'Interior & exterior finishes, texture work, and weatherproof coatings.', sort_order: 6 },
    'Architecture': { icon: 'Compass', description: 'Architectural blueprints, 3D visualization, and municipal approvals.', sort_order: 7 },
    'HVAC': { icon: 'Wind', description: 'AC installation, central cooling, ventilation, and seasonal maintenance.', sort_order: 8 },
    'Waterproofing': { icon: 'Shield', description: 'Terrace, basement, bathroom sealing, and damp-proofing treatments.', sort_order: 9 },
    'Home maintenance': { icon: 'Wrench', description: 'Carpentry, repairs, appliance servicing, and ongoing property upkeep.', sort_order: 10 },
  };
  const existingCats = app.findAllRecords(categories);
  for (const rec of existingCats) {
    const meta = catMeta[rec.getString('name')];
    rec.set('visible', true);
    if (meta) {
      if (!rec.getString('icon')) rec.set('icon', meta.icon);
      if (!rec.getString('description')) rec.set('description', meta.description);
      if (!rec.getInt('sort_order')) rec.set('sort_order', meta.sort_order);
    }
    app.save(rec);
  }

  // 2. Enhance contractors with slug, whatsapp, email, services_offered, service_locations, verified, featured, logo, cover_image
  const contractors = app.findCollectionByNameOrId('contractors');
  const conFields = [
    new TextField({ name: 'slug', max: 200 }),
    new TextField({ name: 'whatsapp', max: 100 }),
    new EmailField({ name: 'email' }),
    new TextField({ name: 'services_offered', max: 2000 }),
    new TextField({ name: 'service_locations', max: 1000 }),
    new BoolField({ name: 'verified' }),
    new BoolField({ name: 'featured' }),
    new FileField({ name: 'logo', maxSelect: 1, maxSize: 3000000, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'] }),
    new FileField({ name: 'cover_image', maxSelect: 1, maxSize: 5000000, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'] }),
  ];
  for (const f of conFields) {
    if (!contractors.fields.getByName(f.name)) contractors.fields.add(f);
  }
  app.save(contractors);

  // 3. Enhance leads with expanded statuses & notes
  const leads = app.findCollectionByNameOrId('leads');
  const statusField = leads.fields.getByName('status');
  if (statusField) {
    statusField.values = ['New', 'Contacted', 'Assigned', 'In Progress', 'Converted', 'Lost', 'Closed'];
  }
  if (!leads.fields.getByName('notes')) {
    leads.fields.add(new TextField({ name: 'notes', max: 5000 }));
  }
  app.save(leads);

  // 4. Enhance marketing_leads with location, service, budget, follow_up_date, notes, expanded status
  const marketing = app.findCollectionByNameOrId('marketing_leads');
  const mStatus = marketing.fields.getByName('status');
  if (mStatus) {
    mStatus.values = ['New', 'Contacted', 'In Progress', 'Converted', 'Lost', 'Closed'];
  }
  const mFields = [
    new TextField({ name: 'location', max: 200 }),
    new TextField({ name: 'service', max: 200 }),
    new TextField({ name: 'budget', max: 100 }),
    new TextField({ name: 'follow_up_date', max: 50 }),
    new TextField({ name: 'notes', max: 5000 }),
  ];
  for (const f of mFields) {
    if (!marketing.fields.getByName(f.name)) marketing.fields.add(f);
  }
  // Make email optional on marketing_leads per spec
  const mEmail = marketing.fields.getByName('email');
  if (mEmail) mEmail.required = false;
  app.save(marketing);

  // 5. Enhance content for site settings & footer info
  const content = app.findCollectionByNameOrId('content');
  const contentFields = [
    new TextField({ name: 'key', max: 100 }),
    new TextField({ name: 'subtitle', max: 500 }),
    new TextField({ name: 'phone', max: 100 }),
    new TextField({ name: 'whatsapp', max: 100 }),
    new TextField({ name: 'email', max: 200 }),
    new TextField({ name: 'address', max: 300 }),
    new TextField({ name: 'instagram', max: 300 }),
    new TextField({ name: 'twitter', max: 300 }),
    new TextField({ name: 'linkedin', max: 300 }),
    new TextField({ name: 'facebook', max: 300 }),
  ];
  for (const f of contentFields) {
    if (!content.fields.getByName(f.name)) content.fields.add(f);
  }
  app.save(content);
}, () => {});
