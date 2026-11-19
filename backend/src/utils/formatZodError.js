export default function formatZodError(err) {
    return err.issues.map((issue) => {
        const field = issue.path[0];

        if (issue.code === "invalid_type" && issue.received === "undefined") {
            return { field, message: `${field} is required!` };
        }

        if (issue.code === "invalid_type") {
            return {
                field,
                message: `${field} must be ${issue.expected}, you sent ${issue.received}.`,
            };
        }

        return { field, message: issue.message };
    });
};
