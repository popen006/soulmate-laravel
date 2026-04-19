-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 22, 2026 at 01:40 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `soulmate_korean_food_mart`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `admin_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','staff','admin','superadmin') NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `date_created` datetime DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`admin_id`, `full_name`, `username`, `password`, `role`, `email`, `phone`, `address`, `status`, `date_created`, `last_login`, `gender`, `birthdate`, `created_by`, `remarks`) VALUES
(1, 'Brix Ivan Baluca', 'admin01', 'admin123', 'admin', 'admin01@system.com', '09981234567', 'Daet, Camarines Norte', 'active', '2026-01-30 19:13:59', NULL, 'Male', '2003-08-22', 0, 'Handles sales and inventory'),
(2, 'Frankie Kiel Taraya', 'admin02', 'admin123\r\n', 'admin', 'admin02@system.com', '09181234567', 'Daet, Camarines Norte', 'active', '2026-01-30 19:13:59', NULL, 'Male', '2004-01-15', 0, 'Manages orders and reservations'),
(3, 'Paul Ace Ocampo', 'admin03', 'admin123', 'admin', 'admin03@system.com', '09281234567', 'Daet, Camarines Norte', 'active', '2026-01-30 19:13:59', NULL, 'Male', '2003-11-30', 0, 'Inventory and product updates');

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `log_id` int(11) NOT NULL,
  `admin_id` int(11) DEFAULT NULL,
  `admin_name` varchar(100) DEFAULT NULL,
  `admin_role` varchar(50) DEFAULT NULL,
  `action` varchar(255) DEFAULT NULL,
  `module` varchar(100) DEFAULT NULL,
  `details` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `action_date` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `product_id` int(11) DEFAULT NULL,
  `quantity` int(11) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `category`
--

CREATE TABLE `category` (
  `category_id` int(11) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `date_created` datetime DEFAULT current_timestamp(),
  `created_by` int(11) DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `display_order` int(11) DEFAULT NULL,
  `is_taxable` tinyint(1) DEFAULT 1,
  `remarks` varchar(255) DEFAULT NULL,
  `min_stock` int(11) DEFAULT NULL,
  `category_code` varchar(20) DEFAULT NULL,
  `priority` int(11) DEFAULT NULL,
  `visibility` enum('visible','hidden') DEFAULT 'visible',
  `archived` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `category`
--

INSERT INTO `category` (`category_id`, `category_name`, `description`, `status`, `date_created`, `created_by`, `updated_at`, `display_order`, `is_taxable`, `remarks`, `min_stock`, `category_code`, `priority`, `visibility`, `archived`) VALUES
(1, 'Instant Noodles & Cups', 'Instant noodle products', 'active', '2026-01-08 14:34:47', 1, NULL, 1, 1, 'Popular items', 30, 'CAT001', 1, 'visible', 0),
(2, 'Snacks & Chips', 'Packaged snack items', 'active', '2026-01-08 14:34:47', 1, NULL, 2, 1, NULL, 40, 'CAT002', 2, 'hidden', 1),
(3, 'Beverages', 'Non-alcoholic drinks', 'active', '2026-01-08 14:34:47', 1, NULL, 3, 1, NULL, 30, 'CAT003', 3, 'visible', 0),
(4, 'Alcoholic Beverages', 'Alcoholic drinks', 'active', '2026-01-08 14:34:47', 1, NULL, 4, 1, NULL, 20, 'CAT004', 4, 'visible', 0),
(5, 'Sauces & Condiments', 'Cooking seasonings', 'active', '2026-01-08 14:34:47', 1, NULL, 5, 1, NULL, 25, 'CAT005', 5, 'visible', 0),
(6, 'Rice, Grains & Noodles', 'Grain-based products', 'active', '2026-01-11 19:56:18', 1, NULL, 6, 1, NULL, 20, 'CAT006', 6, 'visible', 0),
(7, 'Kimchi & Pickled Products', 'Fermented foods', 'active', '2026-01-11 19:56:18', 1, NULL, 7, 1, NULL, 10, 'CAT007', 7, 'visible', 0),
(8, 'Seaweed & Sushi Essentials', 'Food preparation items', 'active', '2026-01-11 19:56:18', 1, NULL, 8, 1, NULL, 15, 'CAT008', 8, 'visible', 0),
(9, 'Frozen Foods', 'Frozen food items', 'active', '2026-01-11 19:56:18', 1, NULL, 9, 1, NULL, 10, 'CAT009', 9, 'visible', 0),
(10, 'Kitchen & Store Supplies', 'Store-use supplies', 'active', '2026-01-11 19:56:18', 1, NULL, 10, 1, NULL, 5, 'CAT010', 10, 'visible', 0);

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `customer_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','staff','admin','superadmin') NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `date_created` datetime DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`customer_id`, `full_name`, `username`, `password`, `role`, `email`, `phone`, `address`, `status`, `date_created`, `last_login`, `gender`, `birthdate`, `created_by`, `remarks`) VALUES
(1, 'Juan Dela Cruz', 'juandelacruz', 'hashed_pass_001', 'customer', 'juan.delacruz@gmail.com', '09171234567', 'Brgy. Poblacion, Mercedes, Camarines Norte', 'active', '2026-01-10 08:30:00', NULL, 'Male', '1998-05-20', 0, 'Walk-in customer'),
(2, 'Maria Santos', 'mariasantos', 'hashed_pass_002', 'customer', 'maria.santos@gmail.com', '09181234568', 'Brgy. San Isidro, San Lorenzo Ruiz, Camarines Norte', 'active', '2026-01-11 09:15:00', NULL, 'Female', '2000-08-12', 0, 'Regular buyer'),
(3, 'Pedro Reyes', 'pedroreyes', 'hashed_pass_003', 'customer', 'pedro.reyes@gmail.com', '09191234569', 'Brgy. Mangcayo, Vinzons, Camarines Norte', 'active', '2026-01-12 10:45:00', NULL, 'Male', '1995-02-10', 0, 'Online order'),
(4, 'Ana Lopez', 'analopez', 'hashed_pass_004', 'customer', 'ana.lopez@gmail.com', '09201234560', 'Brgy. Tulay na Lupa, Labo, Camarines Norte', 'active', '2026-01-13 11:20:00', NULL, 'Female', '1999-11-05', 0, 'Loyal customer'),
(5, 'Mark Villanueva', 'markv', 'hashed_pass_005', 'customer', 'mark.v@gmail.com', '09211234561', 'Brgy. Awitan, Paracale, Camarines Norte', 'active', '2026-01-14 13:00:00', NULL, 'Male', '1997-07-18', 0, 'Bulk buyer'),
(6, 'Grace Lim', 'gracelim', 'hashed_pass_006', 'customer', 'grace.lim@gmail.com', '09221234562', 'Brgy. Mampurog, Basud, Camarines Norte', 'active', '2026-01-15 14:40:00', NULL, 'Female', '2001-03-22', 0, 'Student'),
(7, 'Christian Mendoza', 'cmendoza', 'hashed_pass_007', 'customer', 'christian.m@gmail.com', '09231234563', 'Brgy. Bagong Silang, Jose Panganiban, Camarines Norte', 'active', '2026-01-16 15:10:00', NULL, 'Male', '1996-09-14', 0, 'Office nearby'),
(8, 'Karla Ramos', 'karlar', 'hashed_pass_008', 'customer', 'karla.r@gmail.com', '09241234564', 'Brgy. Kabatuhan, Santa Elena, Camarines Norte', 'active', '2026-01-17 16:25:00', NULL, 'Female', '2002-01-30', 0, 'New customer'),
(9, 'Joseph Bautista', 'jbautista', 'hashed_pass_009', 'customer', 'joseph.b@gmail.com', '09251234565', 'Brgy. San Jose, Talisay, Camarines Norte', 'active', '2026-01-18 17:00:00', NULL, 'Male', '1994-12-09', 0, 'Frequent buyer'),
(10, 'Liza Cruz', 'lizacruz', 'hashed_pass_010', 'customer', 'liza.cruz@gmail.com', '09261234566', 'Brgy. Calabaca, Capalonga, Camarines Norte', 'active', '2026-01-19 18:10:00', NULL, 'Female', '1999-06-25', 0, 'Tourist');

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `inventory_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `stock_in` int(11) DEFAULT 0,
  `stock_out` int(11) DEFAULT 0,
  `current_stock` int(11) NOT NULL,
  `transaction_date` datetime DEFAULT current_timestamp(),
  `reason` varchar(50) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `supplier` varchar(100) DEFAULT NULL,
  `batch_no` varchar(50) DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `cost` decimal(10,2) DEFAULT NULL,
  `location` varchar(100) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `inventory`
--

INSERT INTO `inventory` (`inventory_id`, `product_id`, `stock_in`, `stock_out`, `current_stock`, `transaction_date`, `reason`, `updated_by`, `supplier`, `batch_no`, `expiry_date`, `cost`, `location`, `status`, `remarks`) VALUES
(1, 1, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH001', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(2, 2, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH002', NULL, 130.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(3, 3, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH003', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(4, 4, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH004', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(5, 5, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH005', NULL, 160.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(6, 6, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH006', NULL, 63.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(7, 7, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH007', NULL, 55.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(8, 8, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH008', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(9, 9, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH009', NULL, 75.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(10, 10, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH010', NULL, 145.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(11, 11, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH011', NULL, 80.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(12, 12, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH012', NULL, 95.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(13, 13, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH013', NULL, 90.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(14, 14, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH014', NULL, 90.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(15, 15, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH015', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(16, 16, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH016', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(17, 17, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH017', NULL, 65.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(18, 18, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH018', NULL, 65.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(19, 19, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH019', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(20, 20, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH020', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(21, 21, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH021', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(22, 22, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH022', NULL, 45.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(23, 23, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH023', NULL, 149.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(24, 24, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH024', NULL, 40.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(25, 25, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH025', NULL, 55.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(26, 26, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH026', NULL, 55.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(27, 27, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH027', NULL, 55.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(28, 28, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH028', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(29, 29, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH029', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(30, 30, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH030', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(31, 31, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH031', NULL, 59.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(32, 32, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH032', NULL, 63.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(33, 33, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH033', NULL, 63.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(34, 34, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH034', NULL, 63.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(35, 35, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH035', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(36, 36, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH036', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(37, 37, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH037', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(38, 38, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH038', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(39, 39, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH039', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(40, 40, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH040', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(41, 41, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH041', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(42, 42, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH042', NULL, 159.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(43, 43, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH043', NULL, 189.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(44, 44, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH044', NULL, 349.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(45, 45, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH045', NULL, 125.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(46, 46, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH046', NULL, 255.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(47, 47, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH047', NULL, 255.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(48, 48, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH048', NULL, 290.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(49, 49, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH049', NULL, 149.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(50, 50, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH050', NULL, 110.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(51, 51, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH051', NULL, 499.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(52, 52, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH052', NULL, 110.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(53, 53, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH053', NULL, 250.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(54, 54, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH054', NULL, 550.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(55, 55, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH055', NULL, 550.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(56, 56, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH056', NULL, 640.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(57, 57, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH057', NULL, 525.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(58, 58, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH058', NULL, 525.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(59, 59, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH059', NULL, 130.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(60, 60, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH060', NULL, 130.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(61, 61, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH061', NULL, 130.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(62, 62, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH062', NULL, 130.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(63, 63, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH063', NULL, 165.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(64, 64, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH064', NULL, 90.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(65, 65, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH065', NULL, 135.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(66, 66, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH066', NULL, 100.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(67, 67, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH067', NULL, 100.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(68, 68, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH068', NULL, 120.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(69, 69, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH069', NULL, 200.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(70, 70, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH070', NULL, 75.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(71, 71, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH071', NULL, 175.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(72, 72, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH072', NULL, 890.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(73, 74, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH074', NULL, 230.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(74, 75, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH075', NULL, 550.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(75, 76, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH076', NULL, 159.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(76, 77, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH077', NULL, 112.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(77, 78, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH078', NULL, 112.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(78, 79, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH079', NULL, 75.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(79, 80, 100, 0, 100, '2026-01-25 16:28:51', 'Initial Stock', 1, 'Default Supplier', 'BATCH080', NULL, 65.00, 'Main Warehouse', 'active', 'Auto-generated initial stock'),
(80, 80, 0, 2, 98, '2026-01-26 20:52:02', 'damage items', 0, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(81, 80, 2, 0, 100, '2026-01-26 20:53:04', 'new shipment', 0, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(82, 80, 0, 5, 95, '2026-01-26 22:55:21', 'damage items', 0, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(84, 80, 0, 1, 94, '2026-02-03 22:13:56', 'Sales Transaction', 1, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(85, 80, 0, 1, 93, '2026-02-03 22:54:26', 'Sales Transaction', 1, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(86, 60, 0, 1, 99, '2026-02-03 22:54:26', 'Sales Transaction', 1, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(87, 60, 1, 0, 100, '2026-02-22 08:29:14', 'New Shipment', 0, NULL, NULL, NULL, NULL, NULL, 'active', NULL),
(88, 80, 0, 1, 92, '2026-02-22 14:12:03', 'Sales Transaction\r\nSale Transaction', 0, NULL, NULL, NULL, NULL, NULL, 'active', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `product_id` int(11) NOT NULL,
  `product_name` varchar(100) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `cost_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT 0,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `date_added` datetime DEFAULT current_timestamp(),
  `added_by` int(11) DEFAULT NULL,
  `expiry_date` date DEFAULT NULL,
  `barcode` varchar(50) DEFAULT NULL,
  `unit` varchar(20) DEFAULT NULL,
  `reorder_level` int(11) DEFAULT NULL,
  `is_taxable` tinyint(1) DEFAULT 1,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`product_id`, `product_name`, `category_id`, `price`, `cost_price`, `stock`, `status`, `date_added`, `added_by`, `expiry_date`, `barcode`, `unit`, `reorder_level`, `is_taxable`, `remarks`) VALUES
(1, 'Nongshim Shin Ramyun', 1, 120.00, 100.00, 88, 'active', '2026-01-15 21:00:20', 1, NULL, NULL, 'pcs', 20, 1, NULL),
(3, 'Lotte Milkis Original 250ml', 3, 45.00, 35.00, 196, 'active', '2026-01-15 21:00:20', 1, NULL, NULL, 'ml', 50, 1, NULL),
(4, 'Jinro Peach Soju', 4, 120.00, 100.00, 148, 'active', '2026-01-15 21:00:20', 1, NULL, NULL, 'ml', 30, 1, NULL),
(7, 'Nongshim Shin Ramyun Gourmet Spicy 120g', 1, 55.00, 45.00, 80, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(8, 'Nongshim Soon Veggie Ramyun 112g', 1, 59.00, 45.00, 70, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(9, 'Nongshim Tempura Udon Cup Noodle Soup 62g', 1, 75.00, 60.00, 60, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'cup', 10, 1, NULL),
(10, 'Nissin Seafood Cup Noodle 75g', 1, 145.00, 120.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'cup', 10, 1, NULL),
(11, 'Samyang Buldak Original Hot Chicken Flavor Ramen', 1, 80.00, 65.00, 90, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(12, 'Samyang Buldak Carbonara Hot Chicken Flavor Ramen', 1, 95.00, 75.00, 70, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(13, 'Samyang Buldak Rosé Spicy Stir-Fried Noodles', 1, 90.00, 70.00, 70, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(14, 'Samyang Buldak Quattro Cheese Hot Chicken Flavor Ramen', 1, 90.00, 70.00, 60, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(15, 'Ottogi Jin Ramen Spicy 125g', 1, 45.00, 35.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(16, 'Ottogi Jin Ramen Mild 120g', 1, 45.00, 35.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(17, 'Ottogi Cheese Ramen 111g', 1, 65.00, 50.00, 80, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(18, 'Ottogi Spicy Cheese Ramen 111g', 1, 65.00, 50.00, 80, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(19, 'Ottogi Jin Jjambbong Spicy Seafood Noodle Ramen 130g', 1, 59.00, 45.00, 70, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'pack', 10, 1, NULL),
(21, 'Lotte Milkis Banana 250ml', 3, 45.00, 35.00, 120, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 15, 1, NULL),
(22, 'Lotte Milkis Melon 250ml', 3, 45.00, 35.00, 120, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 15, 1, NULL),
(23, 'Lotte Milkis Original 1.5L', 3, 149.00, 120.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(24, 'Lotte Chilsung Lemon Lime Soda 250ml', 3, 40.00, 30.00, 80, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 15, 1, NULL),
(25, 'Dong-A Otsuka Demisoda Lemon 250ml', 3, 55.00, 40.00, 70, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(26, 'Paldo Pororo Strawberry Flavor 235ml', 3, 55.00, 40.00, 60, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(27, 'Paldo Pororo Apple Flavor 235ml', 3, 55.00, 40.00, 60, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(28, 'Ice Talk Pomegranate Ade 230ml', 3, 59.00, 45.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(29, 'Ice Talk Green Grape Ade 230ml', 3, 59.00, 45.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(30, 'Ice Talk Zero Sugar Peach Iced Tea 230ml', 3, 59.00, 45.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(31, 'Chingu Café Vanilla Latte 190ml', 3, 59.00, 45.00, 50, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(32, 'Yonsei Strawberry Flavored Milk Drink 190ml', 3, 63.00, 50.00, 40, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(33, 'Yonsei Melon Flavored Milk Drink 190ml', 3, 63.00, 50.00, 40, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(34, 'Yonsei Banana Flavored Milk Drink 190ml', 3, 63.00, 50.00, 40, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(36, 'Jinro Fresh Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(37, 'Jinro Grape Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(38, 'Jinro Strawberry Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(39, 'Jinro Green Grape Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(40, 'Jinro Plum Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(41, 'Jinro Original Soju', 4, 120.00, 90.00, 100, 'active', '2026-01-15 21:30:12', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(42, 'Suzuka Teriyaki Sauce 500ml', 5, 159.00, 120.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(43, 'Otafuku Takoyaki Sauce 300g', 5, 189.00, 150.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(44, 'Lee Kum Kee Black Bean Garlic Sauce 368g', 5, 349.00, 250.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(45, 'Suree Tamarind Paste 454g', 5, 125.00, 90.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(46, 'Thai Sriracha Chili Sauce 435ml', 5, 255.00, 200.00, 40, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(47, 'Crying Thaiger Sriracha Hot Chili Sauce 740ml', 5, 255.00, 200.00, 40, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(48, 'Kikkoman Naturally Brewed Soy Sauce 1L', 5, 290.00, 230.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(49, 'Kikkoman Naturally Brewed Soy Sauce 500mL', 5, 149.00, 120.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(50, 'Kikkoman Naturally Brewed Soy Sauce 250mL', 5, 110.00, 80.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(51, 'Kewpie Japanese Style Mayonnaise 1kg', 5, 499.00, 400.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(52, 'Kewpie Mayonnaise Japanese Style 130g', 5, 110.00, 90.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(53, 'Kewpie Japanese Dressing Roasted Sesame 210ml', 5, 250.00, 200.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(54, 'Kewpie Roasted Sesame Dressing 1L', 5, 550.00, 450.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(55, 'Kewpie Sushi Seasoning 1.9L', 5, 550.00, 450.00, 20, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(56, 'Mizkan Grain-Flavored Vinegar 1.8L', 5, 640.00, 500.00, 20, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(57, 'JFDA Basic Cooking Sake 1.8L', 5, 525.00, 400.00, 20, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(58, 'Ifuku Hon Mirin 1.8L', 5, 525.00, 400.00, 20, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'bottle', 10, 1, NULL),
(59, 'Beksul Pork Galbi Sauce 290g', 5, 130.00, 100.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(60, 'Beksul Korean BBQ Pork Galbi Sauce 290g', 5, 130.00, 100.00, 28, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(61, 'Beksul Korean Bulgogi Sauce Beef 290g', 5, 130.00, 100.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(62, 'Beksul Spicy Bulgogi Sauce Pork 290g', 5, 130.00, 100.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 10, 1, NULL),
(63, 'Lotte Luncheon Meat 340g', 5, 165.00, 130.00, 40, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'can', 10, 1, NULL),
(64, 'Japanese Rice 1kg', 6, 90.00, 70.00, 100, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'kg', 20, 1, NULL),
(65, 'Nongbu Glass Noodles 500g', 6, 135.00, 110.00, 80, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pack', 15, 1, NULL),
(66, 'White Sesame Seed 200g', 6, 100.00, 80.00, 100, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'g', 15, 1, NULL),
(67, 'Black Sesame Seeds 200g', 6, 100.00, 80.00, 100, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'g', 15, 1, NULL),
(68, 'Shiitake Mushrooms 200g', 6, 120.00, 100.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'g', 10, 1, NULL),
(69, 'Homemade Kimchi', 7, 200.00, 150.00, 40, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(70, 'Hanul Danmuji Korean Yellow Pickled Radish 120g', 7, 75.00, 50.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(71, 'Yun Shan Ban Danmuji Strips', 7, 175.00, 140.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(72, 'Ifuki Yaki Sushi Nori 100 sheets', 8, 890.00, 700.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(74, 'Bonito Flakes Katsuobushi 500g', 8, 230.00, 200.00, 40, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'g', 10, 1, NULL),
(75, 'Sundori Wasabi Powder 1kg', 8, 550.00, 450.00, 30, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'g', 10, 1, NULL),
(76, 'Fat & Thin Spring Roll Rice Paper 250g', 8, 159.00, 120.00, 50, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(77, 'Yopokki Sweet & Spicy Topokki 140g', 9, 112.00, 90.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(78, 'Yopokki Cheese Topokki Rice Cake Pouch 140g', 9, 112.00, 90.00, 60, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(79, 'NK Max Safe Butane Gas 220g', 10, 75.00, 50.00, 100, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL),
(80, 'Bamboo Sushi Rolling Mat 23x24cm', 10, 65.00, 50.00, 46, 'active', '2026-01-15 21:51:32', 1, NULL, NULL, 'pcs', 10, 1, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE `reservations` (
  `id` int(11) NOT NULL,
  `reservation_code` varchar(50) NOT NULL,
  `customer_name` varchar(255) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `pickup_date` date NOT NULL,
  `pickup_time` time NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled') DEFAULT 'pending',
  `total_amount` decimal(10,2) NOT NULL,
  `payment_status` enum('paid','unpaid') DEFAULT 'unpaid',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `remarks` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reservation_details`
--

CREATE TABLE `reservation_details` (
  `detail_id` int(11) NOT NULL,
  `reservation_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) DEFAULT 0.00,
  `tax` decimal(10,2) DEFAULT 0.00,
  `status` varchar(50) DEFAULT 'pending',
  `remarks` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `superadmin`
--

CREATE TABLE `superadmin` (
  `superadmin_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','staff','admin','superadmin') NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `phone` varchar(15) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `date_created` datetime DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `superadmin`
--

INSERT INTO `superadmin` (`superadmin_id`, `full_name`, `username`, `password`, `role`, `email`, `phone`, `address`, `status`, `date_created`, `last_login`, `gender`, `birthdate`, `created_by`, `remarks`) VALUES
(1, 'CJ Buff', 'superadmin', 'super123', 'superadmin', 'cjbuff@soulmate.com', '09171234567', 'Daet, Camarines Norte', 'active', '2026-01-31 17:57:56', NULL, 'Male', '1999-08-15', 0, 'Main system super administrator');

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `transaction_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `transaction_date` datetime DEFAULT current_timestamp(),
  `total_items` int(11) DEFAULT NULL,
  `total_amount` decimal(10,2) DEFAULT NULL,
  `payment_method` enum('cash','gcash','card') DEFAULT 'cash',
  `discount` decimal(10,2) DEFAULT 0.00,
  `tax` decimal(10,2) DEFAULT 0.00,
  `status` enum('paid','cancelled') DEFAULT 'paid',
  `cashier_id` int(11) DEFAULT NULL,
  `receipt_no` varchar(50) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `transactions`
--

INSERT INTO `transactions` (`transaction_id`, `user_id`, `transaction_date`, `total_items`, `total_amount`, `payment_method`, `discount`, `tax`, `status`, `cashier_id`, `receipt_no`, `created_at`, `updated_at`, `customer_name`, `remarks`) VALUES
(1001, 1, '2026-02-01 10:15:00', 3, 320.00, 'cash', 20.00, 38.40, 'paid', 1, 'RCPT-1001', '2026-02-01 10:15:00', '2026-02-01 10:15:00', 'Juan Dela Cruz', 'Walk-in'),
(1002, 2, '2026-02-01 11:00:00', 2, 240.00, 'gcash', 0.00, 28.80, 'paid', 1, 'RCPT-1002', '2026-02-01 11:00:00', '2026-02-01 11:00:00', 'Maria Santos', 'Regular buyer'),
(1003, 3, '2026-02-01 12:30:00', 4, 520.00, 'cash', 30.00, 62.40, 'paid', 1, 'RCPT-1003', '2026-02-01 12:30:00', '2026-02-01 12:30:00', 'Pedro Reyes', 'Online order'),
(1004, 4, '2026-02-01 14:10:00', 1, 120.00, 'cash', 0.00, 14.40, 'paid', 1, 'RCPT-1004', '2026-02-01 14:10:00', '2026-02-01 14:10:00', 'Ana Lopez', 'Quick purchase'),
(1005, 5, '2026-02-01 16:45:00', 6, 900.00, 'card', 50.00, 102.00, 'paid', 1, 'RCPT-1005', '2026-02-01 16:45:00', '2026-02-01 16:45:00', 'Mark Villanueva', 'Bulk buyer'),
(1006, 1, '2026-02-02 10:00:00', 2, 220.00, 'cash', 10.00, 26.40, 'paid', 1, 'RCPT-1006', '2026-02-01 09:19:11', '2026-02-01 09:19:11', 'Juan Dela Cruz', 'Walk-in'),
(1007, 1, '2026-02-03 22:13:56', 1, 65.00, 'cash', 0.00, 7.80, 'paid', 1, 'RCPT-20260203221356', '2026-02-03 22:13:56', NULL, 'Walk-in', 'Walk-in'),
(1008, 1, '2026-02-03 22:54:26', 2, 195.00, 'cash', 0.00, 23.40, 'paid', 1, 'RCPT-20260203225426', '2026-02-03 22:54:26', NULL, 'Walk-in', 'Walk-in');

-- --------------------------------------------------------

--
-- Table structure for table `transaction_details`
--

CREATE TABLE `transaction_details` (
  `detail_id` int(11) NOT NULL,
  `transaction_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `subtotal` decimal(10,2) DEFAULT NULL,
  `discount` decimal(10,2) DEFAULT 0.00,
  `tax` decimal(10,2) DEFAULT 0.00,
  `date_added` datetime DEFAULT current_timestamp(),
  `added_by` int(11) DEFAULT NULL,
  `status` enum('completed') DEFAULT 'completed',
  `batch_no` varchar(50) DEFAULT NULL,
  `cost` decimal(10,2) DEFAULT NULL,
  `refund_flag` tinyint(1) DEFAULT 0,
  `remarks` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `transaction_details`
--

INSERT INTO `transaction_details` (`detail_id`, `transaction_id`, `product_id`, `quantity`, `price`, `subtotal`, `discount`, `tax`, `date_added`, `added_by`, `status`, `batch_no`, `cost`, `refund_flag`, `remarks`) VALUES
(1, 1001, 1, 2, 100.00, 200.00, 10.00, 24.00, '2026-02-01 10:15:00', 1, '', 'B001', 80.00, 0, 'OK'),
(2, 1001, 2, 1, 120.00, 120.00, 10.00, 14.40, '2026-02-01 10:15:00', 1, '', 'B002', 90.00, 0, 'OK'),
(3, 1002, 3, 2, 120.00, 240.00, 0.00, 28.80, '2026-02-01 11:00:00', 1, '', 'B003', 95.00, 0, 'OK'),
(4, 1003, 1, 3, 100.00, 300.00, 20.00, 36.00, '2026-02-01 12:30:00', 1, '', 'B001', 80.00, 0, 'OK'),
(5, 1003, 4, 1, 220.00, 220.00, 10.00, 26.40, '2026-02-01 12:30:00', 1, '', 'B004', 180.00, 0, 'OK'),
(6, 1004, 2, 1, 120.00, 120.00, 0.00, 14.40, '2026-02-01 14:10:00', 1, '', 'B002', 90.00, 0, 'OK'),
(7, 1005, 5, 6, 150.00, 900.00, 50.00, 102.00, '2026-02-01 16:45:00', 1, '', 'B005', 120.00, 0, 'Bulk order'),
(8, 1006, 1, 1, 100.00, 100.00, 5.00, 12.00, '2026-02-01 09:19:32', 1, '', 'B001', 80.00, 0, 'Walk-in'),
(9, 1006, 2, 1, 120.00, 120.00, 5.00, 14.40, '2026-02-01 09:19:32', 1, '', 'B002', 90.00, 0, 'Walk-in'),
(10, 1007, 80, 1, 65.00, 65.00, 0.00, 7.80, '2026-02-03 22:13:56', 1, '', NULL, NULL, 0, NULL),
(11, 1008, 80, 1, 65.00, 65.00, 0.00, 7.80, '2026-02-03 22:54:26', 1, '', NULL, NULL, 0, NULL),
(12, 1008, 60, 1, 130.00, 130.00, 0.00, 15.60, '2026-02-03 22:54:26', 1, '', NULL, NULL, 0, NULL);

--
-- Triggers `transaction_details`
--
DELIMITER $$
CREATE TRIGGER `after_transaction_detail_insert` AFTER INSERT ON `transaction_details` FOR EACH ROW BEGIN
    UPDATE inventory
    SET stock_out = stock_out + NEW.quantity,
        current_stock = current_stock - NEW.quantity,
        transaction_date = NOW(),
        reason = 'Sale',
        updated_by = NEW.added_by
    WHERE product_id = NEW.product_id
      AND batch_no = NEW.batch_no;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `deduct_stock_after_sale` AFTER INSERT ON `transaction_details` FOR EACH ROW UPDATE products
SET stock = stock - NEW.quantity
WHERE product_id = NEW.product_id
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_update_inventory_after_sale` AFTER INSERT ON `transaction_details` FOR EACH ROW BEGIN
    UPDATE products
    SET stock = stock - NEW.quantity
    WHERE product_id = NEW.product_id;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`admin_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`log_id`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cart_user` (`user_id`);

--
-- Indexes for table `category`
--
ALTER TABLE `category`
  ADD PRIMARY KEY (`category_id`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`customer_id`);

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`inventory_id`),
  ADD KEY `fk_inventory_product` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`product_id`),
  ADD KEY `fk_product_category` (`category_id`);

--
-- Indexes for table `reservations`
--
ALTER TABLE `reservations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reservation_code` (`reservation_code`);

--
-- Indexes for table `reservation_details`
--
ALTER TABLE `reservation_details`
  ADD PRIMARY KEY (`detail_id`),
  ADD KEY `reservation_id` (`reservation_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `superadmin`
--
ALTER TABLE `superadmin`
  ADD PRIMARY KEY (`superadmin_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`transaction_id`),
  ADD KEY `fk_transaction_user` (`user_id`);

--
-- Indexes for table `transaction_details`
--
ALTER TABLE `transaction_details`
  ADD PRIMARY KEY (`detail_id`),
  ADD KEY `fk_detail_transaction` (`transaction_id`),
  ADD KEY `fk_detail_product` (`product_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin`
--
ALTER TABLE `admin`
  MODIFY `admin_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `log_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `category`
--
ALTER TABLE `category`
  MODIFY `category_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `customer_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4973;

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `inventory_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=89;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `product_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=86;

--
-- AUTO_INCREMENT for table `reservations`
--
ALTER TABLE `reservations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reservation_details`
--
ALTER TABLE `reservation_details`
  MODIFY `detail_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `superadmin`
--
ALTER TABLE `superadmin`
  MODIFY `superadmin_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `transactions`
--
ALTER TABLE `transactions`
  MODIFY `transaction_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1009;

--
-- AUTO_INCREMENT for table `transaction_details`
--
ALTER TABLE `transaction_details`
  MODIFY `detail_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
