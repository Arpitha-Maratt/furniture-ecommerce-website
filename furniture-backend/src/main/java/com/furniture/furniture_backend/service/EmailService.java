
package com.furniture.furniture_backend.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import com.furniture.furniture_backend.entity.Order;
import com.furniture.furniture_backend.entity.OrderItem;
import java.time.format.DateTimeFormatter;
import com.furniture.furniture_backend.entity.OrderStatus;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendLowStockEmail(
            String productName,
            int stock) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("sridurgafurniture20@gmail.com");
        message.setSubject("Low Stock Alert - Furniture Store");

        message.setText(
                "Hello Admin,\n\n" +
                        "A product has reached low stock.\n\n" +
                        "Product Name: " + productName + "\n" +
                        "Available Stock: " + stock + "\n\n" +
                        "Please restock this product.\n\n" +
                        "Regards,\nSriDurga Furniture"
        );

        mailSender.send(message);
    }

    public void sendWelcomeEmail(
            String customerEmail,
            String firstName) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(customerEmail);

        message.setSubject(
                "Account Created at SriDurga Furniture"
        );

        message.setText(
                "Hello " + firstName + ",\n\n" +
                        "Welcome to SriDurga Furniture!\n\n" +
                        "Thank you for choosing our shop. " +
                        "We're delighted to have you with us.\n\n" +
                        "Please explore our collection and browse " +
                        "our lovely products.\n\n" +
                        "We look forward to staying in touch with you!\n\n" +
                        "Regards,\n" +
                        "SriDurga Furniture Team"
        );

        mailSender.send(message);
    }

    public void sendLoginEmail(
            String customerEmail,
            String firstName) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(customerEmail);

        message.setSubject(
                "Login Successful - SriDurga Furniture"
        );

        message.setText(
                "Hello " + firstName + ",\n\n" +
                        "You have successfully logged in to your " +
                        "SriDurga Furniture account.\n\n" +
                        "Thank you for choosing us!\n\n" +
                        "If you did not perform this login, " +
                        "please contact us.\n\n" +
                        "Regards,\nSriDurga Furniture Team"
        );

        mailSender.send(message);
    }

    public void sendOrderConfirmationEmail(Order order) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(order.getUser().getEmail());

        message.setSubject(
                "Order Confirmation - " + order.getOrderNumber()
        );

        StringBuilder emailBody = new StringBuilder();

        emailBody.append("Hello ")
                .append(order.getUser().getFirstName())
                .append(" ")
                .append(order.getUser().getLastName())
                .append(",\n\n");

        emailBody.append("Thank you for shopping with SriDurga Furniture!\n");
        emailBody.append("Your order has been placed successfully.\n\n");

        emailBody.append("========== ORDER DETAILS ==========\n");

        emailBody.append("Order Number: ")
                .append(order.getOrderNumber()).append("\n");

        emailBody.append("Order Date: ")
                .append(order.getCreatedAt().format(
                        DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm")))
                .append("\n");

        emailBody.append("Order Status: ")
                .append(order.getStatus()).append("\n\n");

        emailBody.append("========== CUSTOMER DETAILS ==========\n");

        emailBody.append("Name: ")
                .append(order.getUser().getFirstName())
                .append(" ")
                .append(order.getUser().getLastName()).append("\n");

        emailBody.append("Email: ")
                .append(order.getUser().getEmail()).append("\n");

        emailBody.append("Phone: ")
                .append(order.getUser().getPhoneNumber()).append("\n\n");

        emailBody.append("========== PRODUCT DETAILS ==========\n");

        int itemNumber = 1;

        for (OrderItem item : order.getItems()) {

            emailBody.append("\nProduct ").append(itemNumber++).append("\n");

            emailBody.append("Name: ")
                    .append(item.getProductName()).append("\n");

            emailBody.append("Category: ")
                    .append(item.getProduct().getCategory()).append("\n");

            emailBody.append("Brand: ")
                    .append(item.getProduct().getBrand()).append("\n");

            emailBody.append("Quantity: ")
                    .append(item.getQuantity()).append("\n");

            emailBody.append("Unit Price: Rs. ")
                    .append(item.getPrice()).append("\n");

            emailBody.append("Subtotal: Rs. ")
                    .append(item.getSubtotal()).append("\n");
        }

        emailBody.append("\n========== DELIVERY ADDRESS ==========\n");

        emailBody.append("Name: ")
                .append(order.getAddress().getFullName()).append("\n");

        emailBody.append("Phone: ")
                .append(order.getAddress().getPhoneNumber()).append("\n");

        emailBody.append("House Number: ")
                .append(order.getAddress().getHouseNumber()).append("\n");

        emailBody.append("Street: ")
                .append(order.getAddress().getStreet()).append("\n");

        emailBody.append("Landmark: ")
                .append(order.getAddress().getLandmark()).append("\n");

        emailBody.append("City: ")
                .append(order.getAddress().getCity()).append("\n");

        emailBody.append("State: ")
                .append(order.getAddress().getState()).append("\n");

        emailBody.append("Country: ")
                .append(order.getAddress().getCountry()).append("\n");

        emailBody.append("PIN Code: ")
                .append(order.getAddress().getPincode()).append("\n\n");

        emailBody.append("========== PAYMENT SUMMARY ==========\n");

        emailBody.append("Total Amount: Rs. ")
                .append(order.getTotalAmount()).append("\n\n");

        emailBody.append("Thank you for choosing SriDurga Furniture!\n\n");

        emailBody.append("Regards,\nSriDurga Furniture Team");

        message.setText(emailBody.toString());

        mailSender.send(message);
    }

    public void sendOrderStatusUpdateEmail(
            Order order,
            OrderStatus previousStatus,
            OrderStatus newStatus) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(order.getUser().getEmail());

        message.setSubject(
                "Order Status Updated - " + order.getOrderNumber()
        );

        message.setText(
                "Hello " + order.getUser().getFirstName() + ",\n\n" +
                        "Your order status has been updated.\n\n" +
                        "========== ORDER DETAILS ==========\n" +
                        "Order Number: " + order.getOrderNumber() + "\n" +
                        "Previous Status: " + previousStatus + "\n" +
                        "Current Status: " + newStatus + "\n" +
                        "Total Amount: Rs. " + order.getTotalAmount() + "\n\n" +
                        "Thank you for choosing SriDurga Furniture!\n\n" +
                        "Regards,\nSriDurga Furniture Team"
        );

        mailSender.send(message);
    }

    public void sendAdminOrderCancellationEmail(Order order) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("sridurgafurniture20@gmail.com");

        message.setSubject(
                "Customer Cancelled Order - " + order.getOrderNumber()
        );

        message.setText(
                "Hello Admin,\n\n" +
                        "A customer has cancelled an order.\n\n" +
                        "========== ORDER DETAILS ==========\n" +
                        "Order Number: " + order.getOrderNumber() + "\n" +
                        "Customer Name: " +
                        order.getUser().getFirstName() + " " +
                        order.getUser().getLastName() + "\n" +
                        "Customer Email: " + order.getUser().getEmail() + "\n" +
                        "Customer Phone: " + order.getUser().getPhoneNumber() + "\n" +
                        "Total Amount: Rs. " + order.getTotalAmount() + "\n" +
                        "Order Status: CANCELLED\n\n" +
                        "Please check the order details in the admin panel.\n\n" +
                        "Regards,\nSriDurga Furniture"
        );

        mailSender.send(message);
    }

    public void sendPasswordResetEmail(
            String customerEmail,
            String firstName,
            String resetToken) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(customerEmail);

        message.setSubject(
                "Password Reset Request - SriDurga Furniture"
        );

        message.setText(
                "Hello " + firstName + ",\n\n" +
                        "We received a request to reset your password.\n\n" +
                        "Your password reset token is:\n\n" +
                        resetToken + "\n\n" +
                        "This token expires in 15 minutes and can only be used once.\n\n" +
                        "If you did not request this, please ignore this email.\n\n" +
                        "Regards,\nSriDurga Furniture Team"
        );

        mailSender.send(message);
    }


    public void sendContactMessageEmail(
            String customerName,
            String customerEmail,
            String subject,
            String customerMessage) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo("sridurgafurniture20@gmail.com");

        message.setReplyTo(customerEmail);

        message.setSubject(
                "Contact Enquiry - " + subject
        );

        message.setText(
                "Hello Sri Durga Furniture Team,\n\n" +
                        "You have received a new message through the website contact form.\n\n" +
                        "========== CUSTOMER DETAILS ==========\n" +
                        "Name: " + customerName + "\n" +
                        "Email: " + customerEmail + "\n\n" +
                        "========== MESSAGE DETAILS ==========\n" +
                        "Subject: " + subject + "\n\n" +
                        "Message:\n" + customerMessage + "\n\n" +
                        "======================================\n\n" +
                        "Regards,\nSri Durga Furniture Website"
        );

        mailSender.send(message);
    }

}
