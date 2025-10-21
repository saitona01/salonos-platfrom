import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(join(__dirname, '../frontend')));

// In-memory database
let salons = {};
let appointments = {};
let clients = {};
let services = {};

// Initialize demo data
function initializeDemoData() {
    const salonId = 'demo-salon-1';
    
    salons[salonId] = {
        id: salonId,
        name: 'Beauty Salon Maroc',
        brandColor: '#C0397A'
    };

    services[salonId] = [
        { id: '1', name: 'Manicure Classique', duration: 45, price: 120 },
        { id: '2', name: 'Pédicure Luxe', duration: 60, price: 150 },
        { id: '3', name: 'Soin du Visage', duration: 75, price: 200 }
    ];

    appointments[salonId] = [
        {
            id: '1',
            clientId: '1',
            serviceId: '1',
            startTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 45 * 60 * 1000).toISOString(),
            status: 'scheduled',
            price: 120
        }
    ];

    console.log('✅ Demo data initialized');
}

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'SalonOS is running on Vercel! 🚀',
        timestamp: new Date().toISOString()
    });
});

app.get('/api/salons/:salonId/appointments', (req, res) => {
    const { salonId } = req.params;
    res.json(appointments[salonId] || []);
});

app.post('/api/salons/:salonId/appointments', (req, res) => {
    const { salonId } = req.params;
    const appointmentData = req.body;

    try {
        const appointmentId = `appt-${Date.now()}`;
        
        if (!appointments[salonId]) appointments[salonId] = [];
        
        appointments[salonId].push({
            id: appointmentId,
            ...appointmentData,
            createdAt: new Date().toISOString()
        });

        res.json({
            success: true,
            message: 'Appointment created!',
            appointmentId
        });

    } catch (error) {
        res.status(500).json({ error: 'Failed to create appointment' });
    }
});

app.get('/api/salons/:salonId/services', (req, res) => {
    const { salonId } = req.params;
    res.json(services[salonId] || []);
});

// Webhook endpoint
app.post('/webhook/ghl-booking', (req, res) => {
    try {
        const { salonId, appointmentData, clientData } = req.body;
        
        console.log('📥 Received webhook:', salonId);

        // Simulate appointment creation
        const appointmentId = `webhook-${Date.now()}`;
        
        if (!appointments[salonId]) appointments[salonId] = [];
        appointments[salonId].push({
            id: appointmentId,
            ...appointmentData,
            createdAt: new Date().toISOString()
        });

        res.json({ 
            success: true, 
            message: 'Webhook received!',
            appointmentId 
        });

    } catch (error) {
        res.status(500).json({ error: 'Webhook error' });
    }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(join(__dirname, '../frontend/calendar.html'));
});

// Initialize and start server
initializeDemoData();

// Export for Vercel
export default app;