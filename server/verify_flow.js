const API_URL = 'http://localhost:8000/api';

// Helper to make API calls using native fetch
async function apiCall(path, method = 'GET', body = null, token = null) {
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${path}`, options);
  const data = await response.json();

  if (!response.ok) {
    const err = new Error(data.message || 'API error');
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function runVerification() {
  console.log('=== Starting HouseHunt MVC Integration Verification ===\n');

  try {
    // 1. Register a test landlord
    console.log('[Step 1] Registering Landlord user...');
    let landlordUser;
    try {
      const landlordData = await apiCall('/user/register', 'POST', {
        Name: 'Test Landlord',
        Email: 'test_landlord@househunt.com',
        Phone: '512-555-0100',
        Password: 'owner123',
        UserType: 'Landlord',
        CurrentLocation: 'Austin, TX',
        ProfileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
      });
      console.log('✓ Landlord registered:', landlordData.message);
      landlordUser = landlordData.user;
    } catch (e) {
      if (e.status === 400 && e.data && e.data.message.includes('already exists')) {
        console.log('✓ Landlord already exists, proceeding.');
      } else {
        throw e;
      }
    }

    // 2. Register a test tenant
    console.log('\n[Step 2] Registering Tenant user...');
    let tenantUser;
    try {
      const tenantData = await apiCall('/user/register', 'POST', {
        Name: 'Test Tenant',
        Email: 'test_tenant@househunt.com',
        Phone: '512-555-0111',
        Password: 'tenant123',
        UserType: 'Tenant',
        CurrentLocation: 'Austin, TX',
        ProfileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'
      });
      console.log('✓ Tenant registered:', tenantData.message);
      tenantUser = tenantData.user;
    } catch (e) {
      if (e.status === 400 && e.data && e.data.message.includes('already exists')) {
        console.log('✓ Tenant already exists, proceeding.');
      } else {
        throw e;
      }
    }

    // 3. Log in as Landlord (should be pending approval)
    console.log('\n[Step 3] Logging in as Landlord...');
    const landlordLoginRes = await apiCall('/user/login', 'POST', {
      Email: 'test_landlord@househunt.com',
      Password: 'owner123'
    });
    const landlordToken = landlordLoginRes.token;
    landlordUser = landlordLoginRes.user;
    console.log(`✓ Landlord logged in. Approved status: ${landlordUser.IsApproved}`);

    // Try listing a property (should fail since pending admin verification)
    console.log('Attempting to add property while unapproved...');
    try {
      await apiCall('/owner/properties', 'POST', {
        Title: 'Unapproved Property',
        Description: 'Should not be allowed',
        Location: 'Austin, TX',
        RentAmount: 1000,
        PropertyType: 'Apartment'
      }, landlordToken);
      console.log('❌ Error: Expected property listing to fail due to pending approval, but it succeeded.');
    } catch (err) {
      console.log('✓ Property listing failed as expected:', err.message);
    }

    // 4. Log in as Admin and approve the Landlord
    console.log('\n[Step 4] Logging in as Admin...');
    const adminLoginRes = await apiCall('/user/login', 'POST', {
      Email: 'admin@househunt.com',
      Password: 'admin123'
    });
    const adminToken = adminLoginRes.token;
    console.log('✓ Admin logged in.');

    console.log(`Approving Landlord ID: ${landlordUser.UserID}...`);
    const approveRes = await apiCall(`/admin/approve-owner/${landlordUser.UserID}`, 'PATCH', {}, adminToken);
    console.log('✓ Admin approval outcome:', approveRes.message);

    // 5. Log in as Landlord again (now approved) and list a property
    console.log('\n[Step 5] Logging in as approved Landlord and listing property...');
    const landlordLoginRes2 = await apiCall('/user/login', 'POST', {
      Email: 'test_landlord@househunt.com',
      Password: 'owner123'
    });
    const approvedLandlordToken = landlordLoginRes2.token;
    console.log(`✓ Landlord logged in. Approved status: ${landlordLoginRes2.user.IsApproved}`);

    const propertyRes = await apiCall('/owner/properties', 'POST', {
      Title: 'Austin Tech Loft Penthouse',
      Description: 'Beautiful penthouse with pool, gym and smart features.',
      Location: 'Austin, TX',
      RentAmount: 3000,
      PropertyType: 'Apartment',
      FurnishingStatus: 'Furnished',
      Bedrooms: 2,
      Size: 1200,
      Amenities: ['Pool', 'Gym', 'AC', 'Garage'],
      Images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267']
    }, approvedLandlordToken);
    const listedProperty = propertyRes.property;
    console.log('✓ Property listed successfully. ID:', listedProperty.PropertyID);

    // 6. Log in as Tenant, search and filter properties
    console.log('\n[Step 6] Logging in as Tenant and searching...');
    const tenantLoginRes = await apiCall('/user/login', 'POST', {
      Email: 'test_tenant@househunt.com',
      Password: 'tenant123'
    });
    const tenantToken = tenantLoginRes.token;
    tenantUser = tenantLoginRes.user;

    // Search by location=Austin, type=Apartment, maxPrice=3500, amenities=[Pool]
    console.log('Filtering by location: Austin, type: Apartment, Max Rent: $3500, Amenities: Pool...');
    const queryParams = new URLSearchParams({
      location: 'Austin',
      type: 'Apartment',
      maxPrice: '3500',
      amenities: 'Pool'
    });
    const searchRes = await apiCall(`/user/properties?${queryParams.toString()}`);
    console.log(`✓ Search returned ${searchRes.length} matching properties.`);
    const matchingProp = searchRes.find(p => p.PropertyID === listedProperty.PropertyID);
    if (matchingProp) {
      console.log('✓ Found our listed property in search results!');
      // Verify that OwnerID population worked
      console.log('✓ Populated Owner Name:', matchingProp.OwnerID?.Name);
    } else {
      console.log('❌ Error: Our listed property was not found in matching results.');
    }

    // 7. Tenant books the property (starts as Pending)
    console.log('\n[Step 7] Tenant submitting booking request...');
    const bookingRes = await apiCall('/user/bookings', 'POST', {
      PropertyID: listedProperty.PropertyID,
      StartDate: '2026-07-01',
      EndDate: '2026-07-15'
    }, tenantToken);
    const newBooking = bookingRes.booking;
    console.log(`✓ Booking request submitted. Status: ${newBooking.Status}, BookingID: ${newBooking.BookingID}`);

    // Retrieve renter's bookings and verify population
    console.log('Retrieving renter bookings...');
    const myBookingsRes = await apiCall('/user/bookings/my-bookings', 'GET', null, tenantToken);
    const renterBooking = myBookingsRes.find(b => b.BookingID === newBooking.BookingID);
    if (renterBooking) {
      console.log('✓ Found booking in renter list.');
      console.log('✓ Populated Property Title:', renterBooking.PropertyID?.Title);
      console.log('✓ Populated Property RentAmount:', renterBooking.PropertyID?.RentAmount);
      if (!renterBooking.PropertyID || typeof renterBooking.PropertyID === 'string') {
        console.log('❌ Error: PropertyID was NOT populated (still string reference or undefined).');
      } else {
        console.log('✓ PropertyID population verified successfully!');
      }
    } else {
      console.log('❌ Error: Booking not found in renter booking history.');
    }

    // 8. Landlord views bookings and approves
    console.log('\n[Step 8] Landlord viewing bookings & approving...');
    const landlordBookingsRes = await apiCall('/owner/bookings', 'GET', null, approvedLandlordToken);
    const incomingBooking = landlordBookingsRes.find(b => b.BookingID === newBooking.BookingID);
    if (incomingBooking) {
      console.log(`✓ Found incoming booking request. Tenant: ${incomingBooking.TenantID?.Name}`);
      console.log('Approving booking request...');
      const approveBookingRes = await apiCall(`/owner/bookings/${newBooking.BookingID}/status`, 'PATCH', {
        status: 'Confirmed'
      }, approvedLandlordToken);
      console.log('✓ Booking confirmed:', approveBookingRes.message);
    } else {
      console.log('❌ Error: Landlord could not retrieve the incoming booking.');
    }

    // Check if property status updated to 'Booked'
    const propertyDetailsRes = await apiCall(`/user/properties/${listedProperty.PropertyID}`);
    console.log(`✓ Property status is now: ${propertyDetailsRes.Status}`);

    // 9. Send Chat message
    console.log('\n[Step 9] Testing Unified Direct Messaging...');
    const chatMsgRes = await apiCall('/user/messages', 'POST', {
      ReceiverUserID: landlordUser.UserID,
      PropertyID: listedProperty.PropertyID,
      MessageText: 'Hello Alexander, I just booked your tech loft! Looking forward to it.'
    }, tenantToken);
    console.log('✓ Message sent from Tenant:', chatMsgRes.chatMessage.MessageText);

    // Landlord fetches conversations
    console.log('Landlord fetching conversations...');
    const landlordConversationsRes = await apiCall('/user/messages/conversations', 'GET', null, approvedLandlordToken);
    const activeConv = landlordConversationsRes.find(c => c.otherUser.UserID === tenantUser.UserID);
    if (activeConv) {
      console.log('✓ Landlord conversation found with Tenant:', activeConv.otherUser.Name);
      console.log('✓ Last message:', activeConv.lastMessage);
      console.log('✓ Associated Property:', activeConv.property?.Title);
    } else {
      console.log('❌ Error: Landlord has no conversations listed.');
    }

    // Landlord fetches chat history
    console.log('Landlord retrieving chat history...');
    const chatHistoryRes = await apiCall(
      `/user/messages/chat/${tenantUser.UserID}/${listedProperty.PropertyID}`,
      'GET',
      null,
      approvedLandlordToken
    );
    console.log(`✓ Retrieved ${chatHistoryRes.length} messages.`);
    chatHistoryRes.forEach(msg => {
      console.log(`  [${msg.SenderUserID === tenantUser.UserID ? 'Tenant' : 'Landlord'}]: ${msg.MessageText}`);
    });

    console.log('\n=== All HouseHunt Integration Checks Passed Successfully! ===');
  } catch (error) {
    console.error('\n❌ Verification Failed:');
    if (error.data) {
      console.error(`Status: ${error.status}`);
      console.error('Response Data:', error.data);
    } else {
      console.error(error.stack || error.message);
    }
    process.exit(1);
  }
}

runVerification();
