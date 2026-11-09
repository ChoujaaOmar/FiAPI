const crypto = require("crypto");
const crypto = require("crypto");
// Helper function to generate the random account number string
function generateAccountNumber() {
    const prefix = "ACC";
    const year = new Date().getFullYear(); // Or hardcode '2021' if it always needs to be 2021

    // Generate a random 3-digit number (or more, e.g., 6 digits for more uniqueness)
    const randomNum = Math.floor(100 + Math.random() * 900); // Generates between 100 and 999

    return `${prefix}${year}${randomNum}`;
}

// Express route controller to create a new user/account
async function createUserAccount(req, res) {
    try {
        let accountNumber;
        let isUnique = false;
        let attempts = 0;
        const maxAttempts = 10; // Prevent infinite loops

        // Loop until we find a truly unique account number in the database
        while (!isUnique && attempts < maxAttempts) {
            accountNumber = generateAccountNumber();

            // Check if this account number already exists in your database
            // Replace 'User' with your actual Mongoose model name
            const existingUser = await User.findOne({
                accountNumber: accountNumber,
            });

            if (!existingUser) {
                isUnique = true;
            }

            attempts++;
        }

        if (!isUnique) {
            return res.status(500).json({
                error: "Unable to generate a unique account number. Please try again.",
            });
        }

        // Create the new user with the unique account number
        const newUser = new User({
            // ... other user data from req.body
            accountNumber: accountNumber,
        });

        await newUser.save();

        return res.status(201).json({
            message: "Account created successfully!",
            accountNumber: accountNumber,
        });
    } catch (error) {
        console.error(error);
        return res
            .status(500)
            .json({ error: "Server error while creating account." });
    }
}
