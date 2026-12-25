# Connect Supabase

About 15 minutes. Do the steps in order.

## 1. Create the project

At [supabase.com](https://supabase.com), create a new project. Choose the **Mumbai** region (closest to Chennai).
Keep the database password somewhere safe. The websites never need it.

## 2. Create the tables

Open **SQL Editor > New query**, paste everything from [setup.sql](setup.sql), and press **Run**.
It should say "Success". Running it again later is safe.

## 3. Add the two connection values

Copy `.env.example` to a new file named `.env` in the main project folder and fill in:

| Line | Where to find it in Supabase |
| --- | --- |
| `VITE_SUPABASE_URL` | Press **Connect** at the top, or Project Settings > Data API. Looks like `https://abcd.supabase.co` |
| `VITE_SUPABASE_KEY` | Project Settings > API Keys. The **publishable** key (or the older `anon` key) |

Never use the **secret** or **service_role** key. It skips every safety rule, and website files are public.

Stop and start the website (`npm run dev`) after changing `.env`.

## 4. Create your admin login

1. **Authentication > Users > Add user > Create new user.** Enter your email and a strong password, and tick
   **Auto Confirm User**.
2. In **SQL Editor**, run this with the same email:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR-EMAIL-HERE'
on conflict do nothing;
```

It should say 1 row was added. Repeat both steps for each staff member. To remove someone, delete their user.

## 5. Open the admin website

```bash
npm run dev:admin
```

Open http://localhost:5180, sign in, then go to **Dates & Rates** and fill in your slot timings.

## 6. Connect Cloudinary (photos and videos)

With `CLOUDINARY_URL` filled in your `.env` file, run this once in the project folder:

```bash
npm run cloudinary
```

It copies a short SQL command. Paste it in Supabase > **SQL Editor** and press **Run**. It should answer
"Cloudinary connected" with your cloud name. Then delete that query, because it contains your secret.

The websites never read this value from `.env`. It is kept encrypted in Supabase, which signs each upload for signed-in
admins only. Never rename it to start with `VITE_`: that would make it public.

If the admin says the database needs an update, do step 2 again. Your data is kept.

## First-screen slideshow

**Ads > New ad > First screen slideshow.** Add a photo or video, a title and a description. Newest comes first, after the
welcome screen. Photos stay 7 seconds; videos play to the end with sound. Browsers
block sound until the visitor's first tap. The sound stops when they scroll down, change the page, or leave the tab.
Best size: 1920 x 1080. Tall posters and reels also work. Videos must be under 40 MB.
Until you add a slide, only the welcome screen is shown.

## Booking offer

Admin > **Dates & Rates > Booking offer**. Enter a percent, for example 10. The website then shows the old price crossed out
and the offer price. You can limit it to a range of event dates, and choose if special dates get it too. The offer also
applies to a price typed for one date. Requests already received keep the price the customer saw.

## Enquiry pop-up and leads

A form with name, phone and optional email opens by itself after 25 seconds on the website, and again after it is
opened or refreshed. Not on the booking page, and not for a day after someone has sent it. Change the time at the top of
`src/components/EnquiryPopup.jsx`. Enquiries are in Admin > **Leads**, with **Download Excel**.

## Testimonials

Admin > **Testimonials**. Paste an Instagram reel or YouTube link and press **Add video**. The video appears on the Home
page under "Real People, Real Celebrations", newest first, with its cover from Instagram or YouTube. A click opens the
video there. The video must be public. With no videos, the section is hidden.

## Billing and the customer's invoice

Admin > **Dates & Rates > Billing**. Change, add or remove charges, and set the GST percent. Each charge is one of:

- **On every booking:** always on the invoice (Cleaning 4,000).
- **Only if the customer adds it:** a tick box on the booking page (LED Screen and DJ 10,000).
- **Customer enters how many:** price per piece (Chair Dressing 10 per chair).
- **After the event, by use:** shown as a note, not in the total (Electricity 25 per unit).

GST is added on the hall rent and all charges. The customer sees the invoice after pressing **Continue** on the booking
page. The database works out the same bill again and saves it with the request; open it with **See bill** under Bookings.

## Special dates (muhurtham days, festivals)

Admin > **Special Dates**. Tap a date to mark or unmark it, and set the special rate there. Special dates are gold with a
star in both calendars. The 2027 muhurtham dates are loaded the first time `setup.sql` runs, with these rates:
morning or night 28,000 (special 32,000), full day 56,000 (special 64,000). Running the file again never undoes your changes.

A price typed for one date in **Dates & Rates** wins over the special rate, and the special rate wins over the usual rate.

## How bookings work

- A customer's request appears under **Bookings > New requests**. The date stays open for now.
- **Confirm** it after the advance is paid. The slot then shows "Not available" on the website.
- **Confirm** also opens WhatsApp with the confirmation and invoice written out. Press Send there. It is sent from the
  WhatsApp that is signed in on that phone or computer, so sign in with the hall's business number. To send it again:
  **Bookings > Confirmed > Send again**. (Bookings you add yourself say **Send invoice** until you have pressed it once.)
- A full-day booking takes both morning and night. Two bookings can never be confirmed for the same slot.
- A request for a slot that is already booked or closed says so, and cannot be confirmed.
- Phone bookings: use **Add booking**. To close a date (repairs, private use): **Dates & Rates > Close slot**.

## Putting both websites online

They are two separate websites from this one folder. Set the two `VITE_` values in your hosting **before** building.

| Website | Build command | Folder to publish |
| --- | --- | --- |
| Main website | `npm run build` | `dist` |
| Admin website | `npm run build:admin` | `dist-admin` |

Put the admin on its own address, for example `admin.yourdomain.com`.

Supabase's free plan pauses a project after about a week with no activity. If that happens, the booking page asks
customers to call. Open the Supabase dashboard to start it again, or use a paid plan.
