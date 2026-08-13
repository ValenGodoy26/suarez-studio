import { pool } from "../config/db.js";

export async function getDashboard(req, res) {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);

    const [appointments] = await pool.query(
      `
      SELECT
        a.id,
        a.full_name AS fullName,
        a.phone,
        a.service AS serviceText,
        a.status,
        a.price_at_booking AS priceAtBooking,
        s.slot_date AS date,
        s.start_time AS startTime,
        s.end_time AS endTime
      FROM appointments a
      JOIN availability_slots s ON s.id = a.slot_id
      WHERE s.slot_date = ?
      ORDER BY s.start_time ASC, a.id ASC
      `,
      [date]
    );

    const [kpiRows] = await pool.query(
      `
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN a.status = 'CONFIRMADA' THEN 1 ELSE 0 END) AS confirmed,
        SUM(CASE WHEN a.status = 'PENDIENTE' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN a.status = 'CANCELADA' THEN 1 ELSE 0 END) AS cancelled,
        SUM(CASE WHEN a.status = 'CONFIRMADA' THEN a.price_at_booking ELSE 0 END) AS revenue
      FROM appointments a
      JOIN availability_slots s ON s.id = a.slot_id
      WHERE s.slot_date = ?
      `,
      [date]
    );

    const [servicesRows] = await pool.query(
      `
      SELECT COUNT(*) AS totalServices
      FROM services
      WHERE is_active = 1
      `
    );

    const [galleryRows] = await pool.query(
      `
      SELECT COUNT(*) AS totalGallery
      FROM gallery_items
      WHERE is_active = 1
      `
    );

    const [slotsRows] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalSlots,
        SUM(CASE WHEN is_booked = 0 THEN 1 ELSE 0 END) AS freeSlots,
        SUM(CASE WHEN is_booked = 1 THEN 1 ELSE 0 END) AS bookedSlots
      FROM availability_slots
      WHERE slot_date = ?
      `,
      [date]
    );

    const [hourRows] = await pool.query(
      `
      SELECT
        LEFT(start_time, 2) AS hourLabel,
        COUNT(*) AS total
      FROM availability_slots
      WHERE slot_date = ?
      GROUP BY LEFT(start_time, 2)
      ORDER BY hourLabel ASC
      `,
      [date]
    );

    return res.json({
      date,
      kpis: {
        total: Number(kpiRows?.[0]?.total || 0),
        confirmed: Number(kpiRows?.[0]?.confirmed || 0),
        pending: Number(kpiRows?.[0]?.pending || 0),
        cancelled: Number(kpiRows?.[0]?.cancelled || 0),
        revenue: Number(kpiRows?.[0]?.revenue || 0),
        totalServices: Number(servicesRows?.[0]?.totalServices || 0),
        totalGallery: Number(galleryRows?.[0]?.totalGallery || 0),
        totalSlots: Number(slotsRows?.[0]?.totalSlots || 0),
        freeSlots: Number(slotsRows?.[0]?.freeSlots || 0),
        bookedSlots: Number(slotsRows?.[0]?.bookedSlots || 0),
      },
      hourlyStats: hourRows.map((item) => ({
        label: `${item.hourLabel}:00`,
        total: Number(item.total || 0),
      })),
      appointments,
    });
  } catch (error) {
    console.error("getDashboard:", error);
    return res.status(500).json({
      message: "Error cargando el dashboard.",
      detail: error.message,
    });
  }
}
