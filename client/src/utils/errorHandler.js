export function getErrorMessage(error) {

    if (error.response) {

        return error.response.data.detail
            || "Something went wrong";

    }

    return "Network error";

}