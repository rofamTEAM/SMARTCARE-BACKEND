import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import * as tpa from '../controllers/tpa.controller';

const router = Router();
router.use(authenticate);

// Organisations
router.get('/organisations', tpa.getOrganisations);
router.post('/organisations', tpa.createOrganisation);
router.get('/organisations/:id', tpa.getOrganisationById);
router.put('/organisations/:id', tpa.updateOrganisation);
router.delete('/organisations/:id', tpa.deleteOrganisation);

// TPA Charges
router.get('/organisations/:orgId/charges', tpa.getOrgCharges);
router.post('/charges', tpa.createOrgCharge);
router.put('/charges/:id', tpa.updateOrgCharge);
router.delete('/charges/:id', tpa.deleteOrgCharge);

export default router;
