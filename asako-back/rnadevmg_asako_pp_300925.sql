-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost:3306
-- Généré le : mar. 30 sep. 2025 à 02:01
-- Version du serveur : 10.11.9-MariaDB-cll-lve
-- Version de PHP : 8.1.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `rnadevmg_asako_pp`
--

-- --------------------------------------------------------

--
-- Structure de la table `cash_movements`
--

CREATE TABLE `cash_movements` (
  `id` int(10) UNSIGNED NOT NULL,
  `member_id` bigint(20) UNSIGNED NOT NULL,
  `cash_register_id` int(10) UNSIGNED NOT NULL,
  `cash_movement_type_id` int(10) UNSIGNED NOT NULL,
  `product` text NOT NULL,
  `supplier_id` bigint(20) UNSIGNED DEFAULT NULL,
  `quantity` double NOT NULL,
  `unit_price` double NOT NULL,
  `total_inflow` double NOT NULL,
  `total_outflow` double NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `movement_date` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `cash_movements`
--

INSERT INTO `cash_movements` (`id`, `member_id`, `cash_register_id`, `cash_movement_type_id`, `product`, `supplier_id`, `quantity`, `unit_price`, `total_inflow`, `total_outflow`, `project_id`, `deleted_at`, `movement_date`) VALUES
(1, 2, 1, 1, 'Prise male et femelle', 1, 1, 23000, 0, 23000, 1, NULL, '2023-11-01'),
(2, 2, 1, 1, '4 DTF: 1 Felana + 3 Hasina (PUBG, Naruto)', 2, 1, 10000, 0, 10000, 1, NULL, '2023-12-15'),
(3, 2, 1, 1, 'Polo pour Iry', 3, 1, 22000, 0, 22000, 1, NULL, '2024-01-08'),
(4, 2, 1, 1, 'DTF Iry et Saint Valentin', 2, 1, 20000, 0, 20000, 1, NULL, '2024-01-10'),
(5, 2, 1, 2, 'Mannequin Homme', 4, 1, 22000, 0, 22000, 1, NULL, '2024-01-18'),
(6, 2, 1, 2, 'Mannequin femme', 4, 1, 12000, 0, 12000, 1, NULL, '2024-01-18'),
(7, 2, 1, 2, 'Sachet mannequin', 4, 1, 1000, 0, 1000, 1, NULL, '2024-01-18'),
(8, 2, 1, 1, 'DTF annif tantine Rado', 2, 1, 50000, 0, 50000, 1, NULL, '2024-01-19'),
(9, 2, 1, 1, '15 T-shirt L', 3, 15, 13000, 0, 195000, 1, NULL, '2024-01-19'),
(10, 2, 1, 1, '5 t-shirt', 5, 5, 10000, 0, 50000, 1, NULL, '2024-01-19'),
(11, 2, 1, 1, 'Polo S Tech Institute', 3, 1, 21000, 0, 21000, 1, NULL, '2024-01-22'),
(12, 2, 1, 2, 'Polo M', 6, 2, 23000, 0, 46000, 1, NULL, '2024-01-22'),
(13, 2, 1, 1, 'Polo L', 6, 1, 24000, 0, 24000, 1, NULL, '2024-01-22'),
(14, 2, 1, 1, 'T shirt L', 7, 1, 10000, 0, 10000, 1, NULL, '2024-01-22'),
(15, 2, 1, 1, 'T shirt L', 6, 1, 14000, 0, 14000, 1, NULL, '2024-01-23'),
(16, 2, 1, 1, 'DTF Tech Institute', 2, 1, 10000, 0, 10000, 1, NULL, '2024-01-24'),
(17, 2, 1, 2, 'Machine de transfert', 8, 1, 830000, 0, 830000, 1, NULL, '2024-01-24'),
(18, 2, 1, 1, 'Stock t shirt L et M', 5, 29, 10000, 0, 290000, 1, NULL, '2024-01-24'),
(19, 2, 1, 1, 'T shirt M et L', 7, 14, 9000, 0, 126000, 1, NULL, '2024-01-24'),
(20, 2, 1, 1, 'Robe rouge', 2, 1, 25000, 0, 25000, 1, NULL, '2024-01-24'),
(21, 2, 1, 1, 'Mug', NULL, 4, 4000, 0, 16000, 1, NULL, '2024-01-24'),
(22, 2, 1, 1, 'Mannequin Homme', 4, 1, 22000, 0, 22000, 1, NULL, '2024-01-24'),
(23, 2, 1, 2, 'Mannequin femme', 4, 1, 12000, 0, 12000, 1, NULL, '2024-01-24'),
(24, 2, 1, 1, 'UV DTF', 9, 1, 25000, 0, 25000, 1, NULL, '2024-01-29'),
(25, 2, 1, 1, 'T shirt L', 9, 1, 14000, 0, 14000, 1, NULL, '2024-01-29'),
(26, 2, 1, 1, 'T-shirt blanc XL', 6, 1, 15000, 0, 15000, 1, NULL, '2024-01-30'),
(27, 2, 1, 1, 'DTF pour couple saint valentin', 2, 1, 50000, 0, 50000, 1, NULL, '2024-01-31'),
(28, 2, 1, 1, '20 Mug', 10, 20, 4750, 0, 95000, 1, NULL, '2024-01-31'),
(29, 2, 1, 3, 'Polo Dyane Iry', NULL, 1, 35000, 35000, 0, 1, NULL, '2024-01-15'),
(30, 3, 1, 4, 'Aide pour caisse', NULL, 1, 250000, 250000, 0, 1, NULL, '2024-01-19'),
(31, 2, 1, 3, '20 t shirt tantine Rado', NULL, 20, 23000, 460000, 0, 1, NULL, '2024-01-19'),
(32, 2, 1, 3, 'T Shirt Tech Institiute ( Sitraka et Rindra )', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-01-27'),
(33, 4, 2, 1, 'DTF Maillot t shirt', 11, 1, 51500, 0, 51500, 1, NULL, '2024-02-01'),
(34, 2, 1, 1, 'UV DTF - 0,81cm', 9, 1, 65000, 0, 65000, 1, NULL, '2024-02-02'),
(35, 4, 2, 1, 'DTF maillot short', 11, 1, 9000, 0, 9000, 1, NULL, '2024-02-02'),
(36, 2, 1, 1, '40 Mug', 10, 57, 5000, 0, 285000, 1, NULL, '2024-02-02'),
(37, 2, 1, 1, 'UV DTF VFL 2024', NULL, 2, 15000, 0, 30000, 1, NULL, '2024-02-03'),
(38, 2, 1, 1, 'T shirt', 5, 3, 12000, 0, 36000, 1, NULL, '2024-02-03'),
(39, 3, 1, 2, 'Facture boky', NULL, 1, 4000, 0, 4000, 1, NULL, '2024-02-03'),
(40, 2, 1, 2, 'Salaire Hasina et Rna', NULL, 2, 100000, 0, 200000, 1, NULL, '2024-02-06'),
(41, 5, 2, 1, 'DTF kakashi + Akatsuki', 11, 1, 13000, 0, 13000, 1, NULL, '2024-02-06'),
(42, 5, 2, 1, 'T shirt Tamatave', 13, 1, 36400, 0, 36400, 1, NULL, '2024-02-06'),
(43, 5, 2, 1, 'T shirt enfant 5 ans', 13, 1, 6000, 0, 6000, 1, NULL, '2024-02-06'),
(44, 2, 1, 1, 'DTF sirene + PUBG', 2, 1, 15000, 0, 15000, 1, NULL, '2024-02-07'),
(45, 2, 1, 2, 'salaire Rado et Ary Ny Aina', NULL, 2, 100000, 0, 200000, 1, NULL, '2024-02-11'),
(46, 2, 1, 1, 'DTF saint valentin', 2, 2, 10000, 0, 20000, 1, NULL, '2024-02-12'),
(47, 2, 1, 1, 'T shirt', 14, 5, 11000, 0, 55000, 1, NULL, '2024-02-13'),
(48, 2, 1, 1, 'DTF Free Fire  + Docteur X', 2, 1, 10000, 0, 10000, 1, NULL, '2024-02-14'),
(49, 2, 1, 1, 'UV DTF', 9, 1, 25000, 0, 25000, 1, NULL, '2024-02-14'),
(50, 2, 1, 1, 'T shirt', NULL, 1, 12000, 0, 12000, 1, NULL, '2024-02-14'),
(51, 2, 1, 1, 'T shirt', NULL, 1, 14000, 0, 14000, 1, NULL, '2024-02-14'),
(52, 5, 2, 1, 'Data Telma', NULL, 1, 25000, 0, 25000, 1, NULL, '2024-02-17'),
(53, 2, 1, 1, 'DTF docteur X + naruto', 2, 1, 10000, 0, 10000, 1, NULL, '2024-02-20'),
(54, 2, 1, 1, 'T shirt XL', 5, 1, 12000, 0, 12000, 1, NULL, '2024-02-20'),
(55, 2, 1, 1, 'DTF docteur X + we bare bears', 2, 1, 10000, 0, 10000, 1, NULL, '2024-02-21'),
(56, 5, 2, 1, 'DTF PK STARS', NULL, 1, 13000, 0, 13000, 1, NULL, '2024-02-28'),
(57, 5, 2, 1, 'T shirt 3 Fuschia', NULL, 1, 26000, 0, 26000, 1, NULL, '2024-02-28'),
(58, 2, 1, 3, 'Tasse Rna Dev', NULL, 1, 15000, 15000, 0, 1, NULL, '2024-02-02'),
(59, 2, 1, 3, '50 Mug VFL', NULL, 50, 13000, 650000, 0, 1, NULL, '2024-02-03'),
(60, 2, 1, 3, 'T shirt XL - Tatie Rado', NULL, 2, 24000, 48000, 0, 1, NULL, '2024-02-05'),
(61, 4, 2, 3, 'Maillot bresil (short + t shirt)', NULL, 16, 7000, 112000, 0, 1, NULL, '2024-02-05'),
(62, 6, 1, 4, 'Aide pour caisse', NULL, 1, 250000, 250000, 0, 1, NULL, '2024-02-06'),
(63, 5, 2, 3, 'T shirt Kakashi', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-10'),
(64, 5, 2, 3, 'Akatsuki', NULL, 1, 27000, 27000, 0, 1, NULL, '2024-02-10'),
(65, 4, 2, 3, 'Papa vous aime', NULL, 2, 30000, 60000, 0, 1, NULL, '2024-02-06'),
(66, 2, 1, 3, 'T shirt TI Tsiry', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-10'),
(67, 6, 1, 3, 'Couple Rilah', NULL, 2, 20000, 40000, 0, 1, NULL, '2024-02-10'),
(68, 3, 1, 3, 'T shirt couple Ivato', NULL, 1, 55000, 55000, 0, 1, NULL, '2024-02-13'),
(69, 2, 1, 3, 'Rose King and Queen', NULL, 2, 20000, 40000, 0, 1, NULL, '2024-02-13'),
(70, 2, 1, 3, 'Docteur X', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-13'),
(71, 2, 1, 3, 'T shirt sirène + free fire', NULL, 4, 20000, 80000, 0, 1, NULL, '2024-02-15'),
(72, 2, 1, 3, 'Polo TI - Haja', NULL, 1, 35000, 35000, 0, 1, NULL, '2024-02-16'),
(73, 2, 1, 3, 'T shirt Tech Institute (Francisca)', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-16'),
(74, 2, 1, 3, 'T shirt Rna Dev', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-18'),
(75, 5, 2, 3, 'T shirt couple kin queen rouge', NULL, 2, 20000, 40000, 0, 1, NULL, '2024-02-17'),
(76, 2, 1, 3, 'Docteur X rose', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-02-23'),
(77, 5, 2, 3, 'T shirt PK STARS', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-02-28'),
(78, 5, 2, 3, 'Tasse Famille photo', NULL, 1, 20000, 20000, 0, 1, NULL, '2024-02-28'),
(79, 2, 1, 4, 'Boost 1re publucation + saint valentin', NULL, 2, 63579.03, 127158.06, 0, 1, NULL, '2024-02-20'),
(80, 2, 1, 2, 'Boost 1re publication + Saint Valentin', NULL, 2, 63579.03, 0, 127158.06, 1, NULL, '2024-02-20'),
(81, 2, 1, 2, 'Frais livraison Mug Anjanahary Hasina', NULL, 1, 2000, 0, 2000, 1, NULL, '2024-03-04'),
(82, 6, 1, 1, 'DTF fleur Anjanahary', 2, 1, 10000, 0, 10000, 1, NULL, '2024-03-04'),
(83, 2, 1, 2, 'Salaire Février Hasina, Rna, Rado et Ary Ny Aina', NULL, 4, 150000, 0, 600000, 1, NULL, '2024-03-05'),
(84, 2, 1, 2, 'Boost publication 8 mars', NULL, 1, 63086.02, 0, 63086.02, 1, NULL, '2024-03-20'),
(85, 2, 1, 4, 'Boost publication 8 mars', NULL, 1, 63086.02, 63086.02, 0, 1, NULL, '2024-03-20'),
(86, 2, 1, 1, 'Impression UV DTF', 9, 1, 25000, 0, 25000, 1, NULL, '2024-03-20'),
(87, 6, 1, 2, 'DTF Machin Chouette', 2, 1, 13000, 0, 13000, 1, NULL, '2024-03-22'),
(88, 4, 2, 1, 'DTF', NULL, 1, 10000, 0, 10000, 1, NULL, '2024-03-09'),
(89, 4, 2, 1, 'achat t shirt 2 + 1 polo + frais', NULL, 1, 41000, 0, 41000, 1, NULL, '2024-03-09'),
(90, 2, 1, 3, 'T shirt couple fleur', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-03-05'),
(91, 2, 1, 3, 'Autocollat anime + dev ( 8 pieces)', NULL, 1, 5000, 5000, 0, 1, NULL, '2024-03-20'),
(92, 2, 1, 3, 'Accompte t-shirt matchin', NULL, 4, 10000, 40000, 0, 1, NULL, '2024-03-21'),
(93, 2, 1, 3, 'T shirt Machin Chouette (reste)', NULL, 1, 62000, 62000, 0, 1, NULL, '2024-03-25'),
(94, 4, 2, 3, 't shirt  2 + 1 polo vente', NULL, 1, 100000, 100000, 0, 1, NULL, '2024-03-09'),
(95, 2, 1, 1, 'DTF Mi\'hart Event', 2, 1, 15000, 0, 15000, 1, NULL, '2024-04-02'),
(96, 1, 1, 1, 'UV DTF adrware (30 * 57 cm)', 9, 1, 25000, 0, 25000, 1, NULL, '2024-04-02'),
(97, 2, 1, 3, 'Akanjo Mi\'hart Event', NULL, 8, 7000, 56000, 0, 1, NULL, '2024-04-03'),
(98, 2, 1, 3, 'Autocollant Adrware', NULL, 1, 3000, 3000, 0, 1, NULL, '2024-04-03'),
(99, 2, 1, 1, 'DTF you &  I', 2, 1, 10000, 0, 10000, 1, NULL, '2024-04-11'),
(100, 2, 1, 1, 'T shirt XL', 15, 1, 11000, 0, 11000, 1, NULL, '2024-04-11'),
(101, 2, 1, 3, 'You & I - Taille L', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-04-12'),
(102, 2, 1, 3, 'You & I - Taille XL', NULL, 1, 26000, 26000, 0, 1, NULL, '2024-04-12'),
(103, 2, 1, 1, 'UV DTF autocollants dev', 9, 1, 25000, 0, 25000, 1, '2025-02-04 19:21:01', '2024-02-16'),
(104, 2, 1, 1, 'UV DTF autocollants dev', 9, 1, 25000, 0, 25000, 1, NULL, '2024-04-16'),
(105, 2, 1, 3, 'Autocollant dev', NULL, 10, 700, 7000, 0, 1, NULL, '2024-04-17'),
(106, 2, 1, 1, 'DTF Mi\'hart Event + Dev: 72cm', 2, 1, 18000, 0, 18000, 1, NULL, '2024-04-17'),
(107, 2, 1, 3, 'T shirt Dev', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-04-18'),
(108, 2, 1, 3, '3 Autocollant', NULL, 1, 2500, 2500, 0, 1, NULL, '2024-04-18'),
(109, 2, 1, 1, 'UV DTF tete de mort: 30 * 57', 9, 1, 25000, 0, 25000, 1, NULL, '2024-04-18'),
(110, 2, 1, 3, 'Autocollant tete de mort (4)', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-04-18'),
(111, 2, 1, 3, 'Dépot DTF Mi\'hart Event Polo (avance 20 000Ar - tokony ho 32 000Ar )', NULL, 1, 20000, 20000, 0, 1, NULL, '2024-04-19'),
(112, 2, 1, 1, 'UV DTF fiara + fianarantsoa', 9, 1, 25000, 0, 25000, 1, NULL, '2024-04-23'),
(113, 2, 1, 3, 'UV DTF Fiara de Micka', NULL, 2, 4500, 9000, 0, 1, NULL, '2024-04-23'),
(114, 2, 1, 3, 'Autocollant Fianarantsoa ( ngeza)', NULL, 1, 17500, 17500, 0, 1, NULL, '2024-04-23'),
(115, 2, 1, 3, 'Autocollant Rna Dev et Impressioneko', NULL, 2, 1000, 2000, 0, 1, NULL, '2024-04-23'),
(116, 2, 1, 3, 'Polo et combinaison Mih art Event', NULL, 1, 19000, 19000, 0, 1, NULL, '2024-04-25'),
(117, 2, 1, 1, 'UV DTF hacker fianarantsoa', 9, 1, 25000, 0, 25000, 1, NULL, '2024-04-25'),
(118, 2, 1, 3, 'Autocollant Hacker Fianarantsoa: 20cm de large (1) et 2 standrad', NULL, 1, 10000, 10000, 0, 1, NULL, '2024-04-25'),
(119, 2, 1, 3, 'Autocollant Fianarantsoa Dev + Luffy', NULL, 1, 5500, 5500, 0, 1, NULL, '2024-04-25'),
(120, 2, 1, 3, 'T shirt can', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-04-25'),
(121, 2, 1, 2, 'Boost autocollant', NULL, 1, 30000, 0, 30000, 1, NULL, '2024-04-20'),
(122, 2, 1, 4, 'Boost autocollant', NULL, 1, 30000, 30000, 0, 1, NULL, '2024-04-20'),
(123, 2, 1, 3, '6 Autocollant fianarantsoa Nick', NULL, 1, 11500, 11500, 0, 1, NULL, '2024-05-02'),
(124, 2, 1, 1, 'UV DTF autocollant Nick + Scarabet', 9, 1, 25000, 0, 25000, 1, NULL, '2024-05-02'),
(125, 2, 1, 1, 'DTF Medical + Hsn + music ( 40 * 57 cm )', 9, 1, 12000, 0, 12000, 1, NULL, '2024-05-02'),
(126, 2, 1, 3, 't-shirt Mioty', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-05-02'),
(127, 2, 1, 3, '6 Autocollant scarabet', NULL, 1, 4000, 4000, 0, 1, NULL, '2024-05-03'),
(128, 2, 1, 3, 'Autocollant pour mpianatra Rna Dev', NULL, 3, 1000, 3000, 0, 1, NULL, '2024-05-04'),
(129, 2, 1, 1, 'Autocollant DTF HRT', 9, 1, 25000, 0, 25000, 1, NULL, '2024-05-08'),
(130, 2, 1, 3, 'Test autocollant Coque phone', NULL, 1, 3000, 3000, 0, 1, NULL, '2024-05-10'),
(131, 2, 1, 3, 'Autocollant HRT', NULL, 6, 1000, 6000, 0, 1, NULL, '2024-05-11'),
(132, 2, 1, 1, 'Stock t shirt M et L', 15, 4, 10000, 0, 40000, 1, NULL, '2024-05-13'),
(133, 2, 1, 1, 'Stock T shirt XL', 15, 6, 11000, 0, 66000, 1, NULL, '2024-05-13'),
(134, 6, 1, 3, 'T Shirt Hasina + DTF ( Flute + SM )', NULL, 2, 25000, 50000, 0, 1, '2025-02-06 08:44:56', '2024-03-14'),
(135, 6, 1, 3, 'T Shirt Hasina + DTF ( Flute + SM )', NULL, 2, 25000, 50000, 0, 1, '2025-02-06 08:44:48', '2024-03-14'),
(136, 6, 1, 3, 'T Shirt Hasina + DTF ( Flute + SM )', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-05-14'),
(137, 6, 1, 3, 'T Shirt vierge Hasina', NULL, 1, 13000, 13000, 0, 1, '2025-02-04 19:25:01', '2024-02-14'),
(138, 6, 1, 3, 'T Shirt vierge Hasina', NULL, 1, 13000, 13000, 0, 1, NULL, '2024-05-14'),
(139, 2, 1, 3, 'T shirt piano Rna', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-05-15'),
(140, 2, 1, 2, 'Boost fete des meres', NULL, 1, 61507, 0, 61507, 1, NULL, '2024-05-15'),
(141, 2, 1, 4, 'Boost fete des meres', NULL, 1, 61507, 61507, 0, 1, NULL, '2024-05-15'),
(142, 2, 1, 3, 'Autocollant dev', NULL, 2, 1500, 3000, 0, 1, NULL, '2024-05-18'),
(143, 2, 1, 1, 'UV DTF 38 autocollants', 9, 1, 25000, 0, 25000, 1, NULL, '2024-05-23'),
(144, 2, 1, 1, 'DTF 40 * 57', 9, 1, 12000, 0, 12000, 1, NULL, '2024-05-23'),
(145, 2, 1, 1, '100 enveloppes', NULL, 1, 8000, 0, 8000, 1, NULL, '2024-05-23'),
(146, 2, 1, 1, '75 craft A5', NULL, 1, 14000, 0, 14000, 1, NULL, '2024-05-23'),
(147, 2, 1, 1, '50 craft A4', NULL, 1, 16000, 0, 16000, 1, NULL, '2024-05-23'),
(148, 2, 1, 3, 'DTF zaza', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-05-23'),
(149, 2, 1, 3, '38 autocollants Anosisoa', NULL, 35, 1000, 35000, 0, 1, NULL, '2024-05-24'),
(150, 2, 1, 3, '3 autocollants Ambodimita', NULL, 3, 1500, 4500, 0, 1, NULL, '2024-05-24'),
(151, 2, 1, 3, '2 T shirt fete des meres - Maroroha Tsimbazaza', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-05-24'),
(152, 2, 1, 1, 'DTF fete des meres DDF 40 * 57', 2, 1, 10000, 0, 10000, 1, NULL, '2024-05-24'),
(153, 2, 1, 3, '3 autocollant Gaio + Triomphe', NULL, 6, 1500, 9000, 0, 1, NULL, '2024-05-25'),
(154, 2, 1, 3, '5 autocollant Fredson Rna Dev', NULL, 5, 1000, 5000, 0, 1, NULL, '2024-05-25'),
(155, 2, 1, 3, 'tee shirt fetes des meres DDF', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-05-26'),
(156, 2, 1, 1, 'Achat 1 sweat capuche - XL', 16, 1, 25000, 0, 25000, 1, NULL, '2024-06-01'),
(157, 2, 1, 1, 'Achat 1 sweat sans capuche - L', 16, 1, 20000, 0, 20000, 1, NULL, '2024-06-01'),
(158, 2, 1, 1, 'Frais transfert MVola pour capuche Goog Izy', NULL, 1, 1300, 0, 1300, 1, NULL, '2024-06-01'),
(159, 2, 1, 3, 'Mug Lecofruit - Hasina', NULL, 15, 12500, 187500, 0, 1, NULL, '2024-06-05'),
(160, 2, 1, 1, '15 mug Tsaralalana', NULL, 15, 5000, 0, 75000, 1, NULL, '2024-06-06'),
(161, 2, 1, 1, 'Autocollant LecoFruit + clavier + retour jugement', 9, 1, 25000, 0, 25000, 1, NULL, '2024-06-06'),
(162, 2, 1, 3, 'Autocollant clavier Rna', NULL, 1, 10000, 10000, 0, 1, NULL, '2024-06-06'),
(163, 2, 1, 1, 'Sachet Impression eko', 17, 200, 400, 0, 80000, 1, NULL, '2024-06-07'),
(164, 2, 1, 1, 'DTF Mioty + NM + société', 2, 1, 10000, 0, 10000, 1, NULL, '2024-06-07'),
(165, 2, 1, 3, 'T-shirt Mioty annif', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-06-08'),
(166, 2, 1, 3, 'Autocollant clavier Tanjona', NULL, 1, 10000, 10000, 0, 1, NULL, '2024-06-11'),
(167, 2, 1, 1, 'UV DTF - chretien faith + test sweat +luffy smile', 2, 1, 25000, 0, 25000, 1, NULL, '2024-06-11'),
(168, 2, 1, 3, 'sweat capuche Rna', NULL, 1, 35000, 35000, 0, 1, NULL, '2024-06-12'),
(169, 2, 1, 3, 'T shirt foi', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-06-13'),
(170, 2, 1, 3, 'T shirt Bab Idola', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-06-13'),
(171, 2, 1, 1, 'Autocollant papillon + Lecofruit', 9, 1, 25000, 0, 25000, 1, NULL, '2024-06-13'),
(172, 2, 1, 3, 'Autocollant papillon + Lalaina Dev', NULL, 15, 1000, 15000, 0, 1, NULL, '2024-06-14'),
(173, 2, 1, 1, 'T shirt pour stock', NULL, 5, 10000, 0, 50000, 1, NULL, '2024-06-17'),
(174, 2, 1, 3, 'Autocollant livre Sarindra - A4 mahery kely', NULL, 1, 18500, 18500, 0, 1, NULL, '2024-06-21'),
(175, 2, 1, 1, 'DTF Idea Rilah', 2, 1, 10000, 0, 10000, 1, NULL, '2024-06-21'),
(176, 2, 1, 3, 'Autocollant guitare Ny Hasina', NULL, 1, 1500, 1500, 0, 1, NULL, '2024-06-21'),
(177, 2, 1, 1, 'UV DTF Hardi et Gaio - 30 * 57', 18, 1, 20000, 0, 20000, 1, NULL, '2024-06-25'),
(178, 2, 1, 3, 'UV DTF Hardi', NULL, 25, 1000, 25000, 0, 1, NULL, '2024-06-25'),
(179, 2, 1, 3, 'Autocollant Rna Dev', NULL, 2, 1500, 3000, 0, 1, NULL, '2024-06-25'),
(180, 2, 1, 3, 'Autocollant Gaio + Basilisse', NULL, 16, 1000, 16000, 0, 1, NULL, '2024-06-30'),
(181, 2, 1, 3, 'Scratch IDEA Rilah', NULL, 5, 5000, 25000, 0, 1, NULL, '2024-06-30'),
(182, 5, 2, 1, 'DTF Bob Marley', NULL, 1, 10000, 0, 10000, 1, NULL, '2024-06-30'),
(183, 5, 2, 1, 'T shirt + frais', NULL, 1, 33000, 0, 33000, 1, NULL, '2024-06-30'),
(184, 5, 2, 3, 'T shirt Bob Marley', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-06-30'),
(185, 2, 1, 3, 'Autocollant', NULL, 18, 1000, 18000, 0, 1, NULL, '2024-07-02'),
(186, 2, 1, 1, 'Impression autocollant', 18, 1, 20000, 0, 20000, 1, NULL, '2024-07-03'),
(187, 2, 1, 3, 'Autocollant piano - Ny Hasina', NULL, 2, 1000, 2000, 0, 1, NULL, '2024-07-03'),
(188, 2, 1, 3, 'T shirt NM', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-07-03'),
(189, 2, 1, 3, 'T shirt - One Piece Rna', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-07-03'),
(190, 2, 1, 1, 'Impression DTF 40cm', 2, 1, 10000, 0, 10000, 1, NULL, '2024-07-13'),
(191, 2, 1, 3, 'T shirt: Impression eko - Dev - Kushina', NULL, 3, 25000, 75000, 0, 1, NULL, '2024-07-13'),
(192, 2, 1, 3, 'T shirt TI Rilah', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-07-21'),
(193, 2, 1, 3, 'T shirt Coquelicot', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-07-26'),
(194, 2, 1, 1, 'UV DTF - Gaio + Ny Hasina', 18, 1, 20000, 0, 20000, 1, NULL, '2024-07-26'),
(195, 2, 1, 3, 'Autocollant Gaio', NULL, 7, 1000, 7000, 0, 1, NULL, '2024-07-26'),
(196, 2, 1, 3, 'Aucollant Ny Hasina - remise 500Ar', NULL, 3, 1500, 4500, 0, 1, NULL, '2024-07-26'),
(197, 2, 1, 1, 'Remise 500 Autocollant Hasina', NULL, 1, 500, 0, 500, 1, NULL, '2024-07-26'),
(198, 2, 1, 4, 'Boost publication t shirt rehetra', NULL, 1, 68000, 68000, 0, 1, NULL, '2024-07-30'),
(199, 2, 1, 1, 'Boost publication t shirt rehetra', NULL, 1, 68000, 0, 68000, 1, NULL, '2024-07-30'),
(200, 2, 1, 3, 'Avance maillot BRCA', NULL, 4, 12500, 50000, 0, 1, NULL, '2024-08-01'),
(201, 2, 1, 1, 'DTF maillot BRCA - Tonton Jo - Itaosy - 1,50cm', 2, 1, 30000, 0, 30000, 1, NULL, '2024-08-02'),
(202, 2, 1, 3, 'DTF pour Itaosy', NULL, 5, 5000, 25000, 0, 1, NULL, '2024-08-02'),
(203, 2, 1, 1, 'T shirt stock + BCRA', 15, 9, 10000, 0, 90000, 1, NULL, '2024-08-02'),
(204, 2, 1, 3, 'Autocollant Programmer Rna', NULL, 1, 1500, 1500, 0, 1, NULL, '2024-08-03'),
(205, 2, 1, 3, 'Reste à payer maillor BCRA', NULL, 4, 12500, 50000, 0, 1, NULL, '2024-08-03'),
(206, 2, 1, 3, 'DTF nurse', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-08-05'),
(207, 2, 1, 1, 'T shirt bleu emeraude XL', 5, 1, 11500, 0, 11500, 1, NULL, '2024-08-06'),
(208, 2, 1, 3, 'T Shirt anime tsy aiko', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-08-06'),
(209, 2, 1, 3, 'DTF anime tsy aiko', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-08-06'),
(210, 2, 1, 1, 'DTF astronate + diego suarez', 2, 1, 18000, 0, 18000, 1, NULL, '2024-08-06'),
(211, 6, 1, 1, 'T shirt bleu foncé', 15, 1, 9000, 0, 9000, 1, NULL, '2024-08-06'),
(212, 6, 1, 1, 'Frais Hasina pour petit cadeau', NULL, 1, 1000, 0, 1000, 1, NULL, '2024-08-06'),
(213, 6, 1, 1, 'T shirt noir', 15, 3, 10000, 0, 30000, 1, NULL, '2024-08-06'),
(214, 2, 1, 3, 'T shirt astronaute + basket', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-08-07'),
(215, 2, 1, 3, 'T shirt Nosy Lonjo', NULL, 1, 27000, 27000, 0, 1, NULL, '2024-08-07'),
(216, 2, 1, 1, 'accompte Event Asia Gasy Festival', NULL, 1, 50000, 0, 50000, 1, NULL, '2024-08-08'),
(217, 6, 1, 1, 'T shirt M', NULL, 1, 9000, 0, 9000, 1, NULL, '2024-08-08'),
(218, 6, 1, 1, 'DTF King & Queen', NULL, 1, 10000, 0, 10000, 1, NULL, '2024-08-08'),
(219, 2, 1, 1, 'UV DTF - Zorro + Samurai', 18, 1, 20000, 0, 20000, 1, NULL, '2024-08-08'),
(220, 2, 1, 1, 'T Shirt 2 S et 1 M', 19, 3, 10000, 0, 30000, 1, NULL, '2024-08-08'),
(221, 2, 1, 3, 'Autocollant Zorro + Samurai', NULL, 2, 1000, 2000, 0, 1, NULL, '2024-08-09'),
(222, 2, 1, 3, 'T shirt king & queen', NULL, 3, 25000, 75000, 0, 1, NULL, '2024-08-09'),
(223, 2, 1, 3, 'Autocollant Itachi', NULL, 1, 1500, 1500, 0, 1, NULL, '2024-08-09'),
(224, 2, 1, 1, 'DTF king fanampiny + catch', NULL, 2, 10000, 0, 20000, 1, NULL, '2024-08-09'),
(225, 2, 1, 1, 'DTF namana hazo - 35 cm', NULL, 1, 7000, 0, 7000, 1, NULL, '2024-08-13'),
(226, 2, 1, 3, 'T shirt ami Tsimbazaza', NULL, 1, 27000, 27000, 0, 1, NULL, '2024-08-14'),
(227, 2, 1, 3, 'DTF tonton Jo - moins A4', NULL, 1, 5000, 5000, 0, 1, NULL, '2024-08-16'),
(228, 2, 1, 1, 'DTF IDEA + Jo', 2, 1, 13000, 0, 13000, 1, NULL, '2024-08-22'),
(229, 2, 1, 1, '15 t shirt pour Asia Gasy Festival', 15, 15, 10000, 0, 150000, 1, NULL, '2024-08-24'),
(230, 2, 1, 1, 'sweat avec capuche', 3, 1, 25000, 0, 25000, 1, NULL, '2024-08-24'),
(231, 2, 1, 1, 'sweat sans capuche', 3, 1, 20000, 0, 20000, 1, NULL, '2024-08-24'),
(232, 2, 1, 3, 'avance sary DTF squad squelette', NULL, 1, 3000, 3000, 0, 1, NULL, '2024-08-28'),
(233, 2, 1, 1, 'DTF bob marley + squad squellette + anime', 2, 1, 22000, 0, 22000, 1, NULL, '2024-08-29'),
(234, 2, 1, 3, 'IDEA Rilah', NULL, 1, 18000, 18000, 0, 1, NULL, '2024-08-30'),
(235, 2, 1, 3, 'RAP sary DTF squad squelette', NULL, 1, 2000, 2000, 0, 1, NULL, '2024-08-30'),
(236, 2, 1, 1, 'Impression couleur stand 10', NULL, 1, 200, 0, 200, 1, NULL, '2024-08-31'),
(237, 2, 1, 3, 'Test autocollant Rna sur bouteille', NULL, 1, 1000, 1000, 0, 1, NULL, '2024-08-31'),
(238, 2, 1, 3, 'Autocollant Dev', NULL, 10, 1000, 10000, 0, 1, NULL, '2024-09-02'),
(239, 2, 1, 1, '3 t shirt', 15, 3, 10000, 0, 30000, 1, NULL, '2024-09-04'),
(240, 2, 1, 1, 'DTF commande anime (le nisy tsy nety ) 135cm', NULL, 1, 27000, 0, 27000, 1, NULL, '2024-09-04'),
(241, 2, 1, 3, 'Sweat a capuche vierge pour Rna', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-09-04'),
(242, 2, 1, 1, 'DTF fix couleur tsy nety (56cm)', NULL, 1, 17000, 0, 17000, 1, NULL, '2024-09-05'),
(243, 2, 1, 1, 't shirt L blanc (stock)', NULL, 3, 10000, 0, 30000, 1, NULL, '2024-09-05'),
(244, 4, 2, 3, '2 T SHIRT BOB MARLEY', NULL, 2, 30000, 60000, 0, 1, NULL, '2024-09-07'),
(245, 6, 1, 3, 'Sweat Hoby', NULL, 1, 35000, 35000, 0, 1, NULL, '2024-09-07'),
(246, 2, 1, 1, 'RAP prix stand Asia Gasy Festival', NULL, 1, 50000, 0, 50000, 1, NULL, '2024-09-08'),
(247, 2, 1, 3, 'Sweat sans capuche Akatsuki', NULL, 1, 35000, 35000, 0, 1, NULL, '2024-09-08'),
(248, 2, 1, 3, 'Autocollant vendu a Asia Gasy Vestival', NULL, 12, 1000, 12000, 0, 1, NULL, '2024-09-08'),
(249, 2, 1, 3, 'Avance t shirt byeblade - tshirt L', NULL, 2, 10000, 20000, 0, 1, NULL, '2024-09-09'),
(250, 2, 1, 1, 'DTF shanks & beyblade & Hisoka', 2, 1, 7000, 0, 7000, 1, NULL, '2024-09-09'),
(251, 2, 1, 1, '2 t shirt XXL', 19, 2, 12000, 0, 24000, 1, NULL, '2024-09-09'),
(252, 2, 1, 1, 't shirt L noir', 19, 1, 10000, 0, 10000, 1, NULL, '2024-09-09'),
(253, 2, 1, 3, 't shirt Tsimbazaza capsat', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-09-10'),
(254, 2, 1, 3, 't shirt XL Andranobevava transport (shanks et hisoka)', NULL, 2, 27000, 54000, 0, 1, NULL, '2024-09-10'),
(255, 2, 1, 3, 'RAP t shirt byelblade', NULL, 2, 10000, 20000, 0, 1, NULL, '2024-09-10'),
(256, 2, 1, 1, 'UV DTF Amabtomainty + Gaio', 18, 1, 20000, 0, 20000, 1, NULL, '2024-09-12'),
(257, 2, 1, 3, 'Autocollant Ambatomainty', NULL, 11, 1000, 11000, 0, 1, NULL, '2024-09-13'),
(258, 2, 1, 1, 'UV DTF gaio + jujutsu kaisen', 18, 1, 20000, 0, 20000, 1, NULL, '2024-09-20'),
(259, 2, 1, 3, 'Autocollant Gaio', NULL, 5, 1000, 5000, 0, 1, NULL, '2024-09-23'),
(260, 2, 1, 4, 'Boost publication anime', NULL, 1, 64000, 64000, 0, 1, NULL, '2024-10-08'),
(261, 2, 1, 2, 'Boost publication anime', NULL, 1, 64000, 0, 64000, 1, NULL, '2024-10-08'),
(262, 2, 1, 3, 'T shirt votez Aina', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-10-09'),
(263, 2, 1, 1, 'DTF Jujutsu kaisen et luffy et Itachi', NULL, 1, 17500, 0, 17500, 1, NULL, '2024-10-10'),
(264, 2, 1, 1, 'T shirt stock + commande', 15, 6, 10000, 0, 60000, 1, NULL, '2024-10-10'),
(265, 2, 1, 4, '1000 ar de moins pour stock t shirt', NULL, 1, 1000, 1000, 0, 1, NULL, '2024-10-10'),
(266, 2, 1, 3, 'T shirty, Itachi, Luffy SMILE, Jujutsy Kaisen, Luffy Gear', NULL, 4, 25000, 100000, 0, 1, NULL, '2024-10-11'),
(267, 2, 1, 1, 'DTF cadeau patron quancaillerie 2000 +  société V', NULL, 1, 10000, 0, 10000, 1, NULL, '2024-10-15'),
(268, 2, 1, 1, 'T shirt 2XL', NULL, 1, 12000, 0, 12000, 1, NULL, '2024-10-15'),
(269, 2, 1, 3, 'T shirt patron quaincaillerie 2000', NULL, 1, 26000, 26000, 0, 1, NULL, '2024-10-15'),
(270, 2, 1, 3, 'Test Rna Dev chemise', NULL, 1, 5000, 5000, 0, 1, NULL, '2024-10-17'),
(271, 2, 1, 3, 'Avance Polo Rajoeline - Total 35 000 ar', NULL, 1, 20000, 20000, 0, 1, NULL, '2024-10-17'),
(272, 2, 1, 3, '11 Autocollant pour guitare electronique - Total 10 000 ar', NULL, 5, 1000, 5000, 0, 1, NULL, '2024-10-17'),
(273, 2, 1, 1, 'Num 2 Rajoelina', NULL, 1, 10000, 0, 10000, 1, '2025-02-06 08:40:01', '2024-01-19'),
(274, 2, 1, 1, 'Num 2 Rajoelina', 20, 1, 10000, 0, 10000, 1, NULL, '2024-10-19'),
(275, 2, 1, 3, 'RAP Rajoelina', NULL, 1, 15000, 15000, 0, 1, NULL, '2024-10-21'),
(276, 2, 1, 3, 'T shirt Itachi M', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-10-22'),
(277, 2, 1, 1, 'DTF back flip + itachi + Bab Idola ( 60cm )', 20, 1, 15000, 0, 15000, 1, NULL, '2024-10-22'),
(278, 2, 1, 1, 'T shirt L noir', 15, 2, 10000, 0, 20000, 1, NULL, '2024-10-22'),
(279, 2, 1, 1, 'T shirt XL bleu marine', 15, 1, 11000, 0, 11000, 1, NULL, '2024-10-22'),
(280, 2, 1, 3, '11 Autocollant pour guitare electronique - Total 10 000 ar  ( RAP )', NULL, 5, 1000, 5000, 0, 1, NULL, '2024-10-22'),
(281, 2, 1, 3, 'T shirt parcours', NULL, 1, 27000, 27000, 0, 1, NULL, '2024-10-23'),
(282, 2, 1, 3, 'T shirt Bab Idola XL', NULL, 1, 26000, 26000, 0, 1, NULL, '2024-10-23'),
(283, 2, 1, 3, 'T shirt Itachi et Akatsuki', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-10-23'),
(284, 2, 1, 3, 'Logo V sur chemise', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-10-25'),
(285, 2, 1, 3, 'T shirt Bart', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-10-25'),
(286, 2, 1, 1, 'DTF Bart', NULL, 1, 10000, 0, 10000, 1, NULL, '2024-10-25'),
(287, 2, 1, 3, 'Autocollant Dev', NULL, 6, 1000, 6000, 0, 1, NULL, '2024-10-30'),
(288, 2, 1, 3, 'T shirt Xl Hasina', NULL, 1, 11000, 11000, 0, 1, NULL, '2024-11-04'),
(289, 2, 1, 3, 'Autocllant pour ligue', NULL, 20, 1000, 20000, 0, 1, NULL, '2024-11-06'),
(290, 2, 1, 1, 'Autocllant clavier', 18, 1, 20000, 0, 20000, 1, NULL, '2024-11-06'),
(291, 2, 1, 3, 'Autocllant clavier', NULL, 1, 15000, 15000, 0, 1, NULL, '2024-11-06'),
(292, 2, 1, 1, 'Autocllant foi Hasina', 18, 1, 20000, 0, 20000, 1, NULL, '2024-11-14'),
(293, 2, 1, 3, 'Autocllant foi Hasina', NULL, 6, 1000, 6000, 0, 1, NULL, '2024-11-15'),
(294, 5, 2, 1, 'dtf maestria basket', NULL, 1, 14400, 0, 14400, 1, NULL, '2024-11-18'),
(295, 5, 2, 3, 'dtf basket', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-11-18'),
(296, 2, 1, 3, 'Avance Polo 18 Holpitaly Manakavaly (50%)', NULL, 9, 30000, 270000, 0, 1, NULL, '2024-11-18'),
(297, 2, 1, 1, 'Avance Polo 18 Holpitaly Manakavaly (50%)', 21, 9, 20000, 0, 180000, 1, NULL, '2024-11-18'),
(298, 2, 1, 1, 'RAP : Avance Polo 18 Holpitaly Manakavaly (50%)', 21, 9, 20000, 0, 180000, 1, NULL, '2024-11-21'),
(299, 2, 1, 1, 'Frais livraison Polo 18 Holpitaly Manakavaly', NULL, 1, 5000, 0, 5000, 1, NULL, '2024-11-21'),
(300, 2, 1, 1, 'DTF 18 Holpitaly Manakavaly : 145cm', 20, 1, 36800, 0, 36800, 1, NULL, '2024-11-21'),
(301, 2, 1, 3, 'RAP Polo 18 Holpitaly Manakavaly (50%)', NULL, 9, 30000, 270000, 0, 1, NULL, '2024-11-21'),
(302, 6, 1, 3, 'T shirt ligue rond', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-11-22'),
(303, 2, 1, 1, 'Stock T shirt (L et M)', 15, 3, 10000, 0, 30000, 1, NULL, '2024-11-23'),
(304, 2, 1, 1, 'Stock T shirt (XL)', 15, 1, 11000, 0, 11000, 1, NULL, '2024-11-23'),
(305, 2, 1, 1, 'T shirt XXL', NULL, 1, 13000, 0, 13000, 1, NULL, '2024-11-23'),
(306, 2, 1, 1, 'DTF t shirt RAP + Basilisse', 20, 1, 20000, 0, 20000, 1, NULL, '2024-11-23'),
(307, 2, 1, 3, 'T shirt RAP -  XXL', NULL, 1, 27000, 27000, 0, 1, NULL, '2024-11-25'),
(308, 2, 1, 1, 'Sweat L', 21, 1, 30000, 0, 30000, 1, NULL, '2024-11-27'),
(309, 2, 1, 1, 'Autocollant Dev (copy ts, error 404)', 18, 1, 20000, 0, 20000, 1, NULL, '2024-11-27'),
(310, 2, 1, 3, 'Autocolllant Dev Itaosy', NULL, 6, 1000, 6000, 0, 1, NULL, '2024-11-28'),
(311, 2, 1, 1, 'DTF Beau.lida maillot + art', 20, 1, 10000, 0, 10000, 1, NULL, '2024-11-28'),
(312, 5, 2, 3, 'T shirt saint valentin', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-11-29'),
(313, 5, 2, 3, 'DTF Basket', NULL, 2, 7000, 14000, 0, 1, NULL, '2024-11-29'),
(314, 2, 1, 3, 'DTF Beau.lida', NULL, 1, 7000, 7000, 0, 1, NULL, '2024-11-30'),
(315, 2, 1, 1, '4 t shirt M', 15, 4, 10000, 0, 40000, 1, NULL, '2024-12-03'),
(316, 2, 1, 1, 't shirt XXL', NULL, 1, 12000, 0, 12000, 1, NULL, '2024-12-03'),
(317, 2, 1, 3, 't shirt Johana', NULL, 1, 25000, 25000, 0, 1, NULL, '2024-12-04'),
(318, 2, 1, 1, 'DTF correction philosophie + art', 20, 1, 10000, 0, 10000, 1, NULL, '2024-12-05'),
(319, 2, 1, 3, 't shirt philosophie et art', NULL, 2, 25000, 50000, 0, 1, NULL, '2024-12-06'),
(320, 2, 1, 1, 'Autocollant Maman', 18, 1, 20000, 0, 20000, 1, NULL, '2024-12-23'),
(321, 2, 1, 3, 'Mug Maman', NULL, 1, 15000, 15000, 0, 1, NULL, '2024-12-24'),
(322, 2, 1, 3, 'Autocollant Rna Casque', NULL, 3, 1000, 3000, 0, 1, NULL, '2024-12-24'),
(323, 2, 1, 3, 'Autocollant Dev Fianarantsoa', NULL, 10, 1000, 10000, 0, 1, NULL, '2025-01-08'),
(324, 2, 1, 3, 'Autocollant Holli casque', NULL, 3, 1000, 3000, 0, 1, NULL, '2025-01-10'),
(325, 2, 1, 4, 'Boost pub promotion 5 000ar', NULL, 1, 65000, 65000, 0, 1, NULL, '2025-01-15'),
(326, 2, 1, 2, 'Boost pub promotion 5 000ar', NULL, 1, 65000, 0, 65000, 1, NULL, '2025-01-15'),
(327, 2, 1, 1, 'T shirt S', 15, 1, 9000, 0, 9000, 1, NULL, '2025-01-18'),
(328, 2, 1, 1, 'T shirt L et M', 15, 5, 10000, 0, 50000, 1, NULL, '2025-01-18'),
(329, 2, 1, 1, 'DTF Itachi + Venom snake devant', 20, 1, 10000, 0, 10000, 1, NULL, '2025-01-20'),
(330, 2, 1, 1, 'UV DTF peaugeot Mika', 18, 1, 20000, 0, 20000, 1, NULL, '2025-01-20'),
(331, 2, 1, 3, 'T shirt Itachi blacn', NULL, 1, 23000, 23000, 0, 1, NULL, '2025-01-20'),
(332, 2, 1, 1, 'T shirt 12ans', NULL, 1, 8000, 0, 8000, 1, NULL, '2025-01-21'),
(333, 2, 1, 1, 'T shirt M', NULL, 1, 10000, 0, 10000, 1, NULL, '2025-01-21'),
(334, 2, 1, 3, 'T shirt XL Itachi', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-01-21'),
(335, 2, 1, 3, 'T shirt L Minato (jaune)', NULL, 1, 20000, 20000, 0, 1, NULL, '2025-01-21'),
(336, 2, 1, 1, 'DTF Itachi + Venom snake derriere', 20, 1, 10000, 0, 10000, 1, NULL, '2025-01-21'),
(337, 2, 1, 3, 'Avance t shirt Livai et Jujutsy Kaiesen', NULL, 1, 27500, 27500, 0, 1, NULL, '2025-01-22'),
(338, 2, 1, 1, 'T shirt bleu marine M', NULL, 1, 10000, 0, 10000, 1, NULL, '2025-01-22'),
(339, 2, 1, 1, 'Frais deplacement Hsn', NULL, 1, 4000, 0, 4000, 1, NULL, '2025-01-22'),
(340, 2, 1, 3, 'T shirt Dubai Haja', NULL, 2, 25000, 50000, 0, 1, NULL, '2025-01-23'),
(341, 2, 1, 3, 'T shiert Venom Snake', NULL, 1, 27000, 27000, 0, 1, NULL, '2025-01-23'),
(342, 2, 1, 3, 'T shirt Minato (blanc) et Akashi', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-01-24'),
(343, 2, 1, 1, 'DTF naruto + equipe 7 + jujutsu kaisen + livai', 20, 1, 15000, 0, 15000, 1, NULL, '2025-01-24'),
(344, 2, 1, 3, 'Sweat Jujutsu Kaisen  Basilisse', NULL, 1, 40000, 40000, 0, 1, NULL, '2025-01-25'),
(345, 2, 1, 3, 'T shirt naruto', NULL, 2, 25000, 50000, 0, 1, NULL, '2025-01-27'),
(346, 2, 1, 3, 'T shirt Kagami', NULL, 1, 20000, 20000, 0, 1, NULL, '2025-01-28'),
(347, 2, 1, 3, 'Autocollant peaugeot + hoonigan', NULL, 1, 7000, 7000, 0, 1, NULL, '2025-01-28'),
(348, 2, 1, 3, 'Autocollant DevOps', NULL, 6, 1000, 6000, 0, 1, NULL, '2025-01-29'),
(349, 2, 1, 1, 'T shirt 10ans', NULL, 1, 7000, 0, 7000, 1, NULL, '2025-01-29'),
(350, 2, 1, 1, 'T shirt S et M', NULL, 2, 9000, 0, 18000, 1, NULL, '2025-01-29'),
(351, 2, 1, 1, 'DTF naruto carnaval 10ans', 20, 1, 10000, 0, 10000, 1, NULL, '2025-01-30'),
(352, 2, 1, 3, 'T shirt naruto carnaval 10 ans', NULL, 1, 22000, 22000, 0, 1, NULL, '2025-01-31'),
(353, 2, 1, 1, 'T shirt 4ans', 15, 2, 5000, 0, 10000, 1, NULL, '2025-02-04'),
(354, 2, 1, 1, 'DTF 4ans + Rova', 20, 1, 11400, 0, 11400, 1, NULL, '2025-02-04'),
(355, 2, 1, 3, 'T shirt 4ans', NULL, 2, 15000, 30000, 0, 1, NULL, '2025-02-05'),
(356, 2, 1, 1, 'Avance sweat \"Atelier\" - TOTAL 23 000 * 4 = 92 000', NULL, 1, 35000, 0, 35000, 1, NULL, '2025-02-05'),
(357, 2, 1, 4, 'Aide pour caisse Tamatave', NULL, 1, 75000, 75000, 0, 1, NULL, '2024-02-06'),
(358, 2, 2, 2, 'Aide pour caisse Tamatave', NULL, 1, 75000, 0, 75000, 1, NULL, '2024-02-06'),
(359, 2, 1, 1, 'UV DTF naman i Hasina', 18, 1, 20000, 0, 20000, 1, NULL, '2025-02-06'),
(360, 2, 1, 3, 'Sweat Malala Rizo', NULL, 2, 35000, 70000, 0, 1, NULL, '2025-02-06'),
(361, 2, 1, 3, '27 Autocollant naman i Hasina', NULL, 25, 1000, 25000, 0, 1, NULL, '2025-02-07'),
(362, 6, 1, 1, 'Stock t shirt! 2Xl, 1L et 1M', NULL, 1, 42000, 0, 42000, 1, NULL, '2025-02-07'),
(363, 2, 1, 1, 'RAP sweat atelier - TOTAL 23 000 * 4 = 92 000', NULL, 1, 57000, 0, 57000, 1, NULL, '2025-02-07'),
(364, 2, 1, 1, 'Livraison sweat atelier - TOTAL 23 000 * 4 = 92 000', NULL, 1, 6000, 0, 6000, 1, NULL, '2025-02-07'),
(365, 2, 1, 1, 'DTF Mi hart Event Polo et DA element: 50cm', 20, 1, 12500, 0, 12500, 1, NULL, '2025-02-07'),
(366, 2, 1, 1, 'sweat tsy nety: 4L', 3, 4, 25000, 0, 100000, 1, NULL, '2025-02-08'),
(367, 2, 1, 1, 'DTF correction saint valentin + mihart event', 20, 1, 10000, 0, 10000, 1, NULL, '2025-02-08'),
(368, 2, 1, 3, 'DTF mi hart event', NULL, 1, 20000, 20000, 0, 1, NULL, '2025-02-08'),
(369, 2, 1, 3, 'Polo + t shirt Mémé', NULL, 2, 25000, 50000, 0, 1, NULL, '2025-02-10'),
(370, 2, 1, 1, '4 t shirt', 15, 4, 10000, 0, 40000, 1, NULL, '2025-02-10'),
(371, 2, 1, 3, '2 t shirt minato et kushina', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-02-10'),
(372, 2, 1, 1, 'DTF Luffy + Rappeur', 20, 1, 15800, 0, 15800, 1, NULL, '2025-02-10'),
(373, 2, 1, 3, 'T shirt naruto baryon', NULL, 1, 20000, 20000, 0, 1, NULL, '2025-02-10'),
(374, 2, 1, 3, 'T shirt Brooklyne', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-02-11'),
(375, 2, 1, 3, 'T shirt one piece', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-02-11'),
(376, 2, 1, 1, 'Sweat Rova', 21, 2, 28000, 0, 56000, 1, NULL, '2025-02-11'),
(377, 2, 1, 1, 'DTF Tambt + naruto Baryon : 55cm', 20, 1, 13000, 0, 13000, 1, NULL, '2025-02-11'),
(378, 2, 1, 3, 'Sweat Rova', NULL, 2, 35000, 70000, 0, 1, NULL, '2025-02-12'),
(379, 2, 1, 1, 'T sgurt XL', NULL, 4, 11000, 0, 44000, 1, NULL, '2025-02-12'),
(380, 2, 1, 1, 'DTF 95 cm', NULL, 1, 23800, 0, 23800, 1, NULL, '2025-02-12'),
(381, 2, 1, 3, 'T shirt Rappeur', NULL, 1, 27000, 27000, 0, 1, NULL, '2025-02-12'),
(382, 2, 1, 3, 'RAP T shirt Naruto Baryon', NULL, 1, 1000, 1000, 0, 1, NULL, '2025-02-12'),
(383, 2, 1, 3, 'Collège  de france sweat', NULL, 2, 35000, 70000, 0, 1, NULL, '2025-02-13'),
(384, 2, 1, 3, 'T shirt Amanda', NULL, 2, 22000, 44000, 0, 1, NULL, '2025-02-13'),
(385, 2, 1, 3, 'T shirt cadenas', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-02-13'),
(386, 2, 1, 1, 'T shirt XL + 15cm', 19, 1, 13000, 0, 13000, 1, NULL, '2025-02-13'),
(387, 2, 1, 1, 'T shirt XL Anto Textil', 15, 1, 13000, 0, 13000, 1, NULL, '2025-02-13'),
(388, 2, 1, 1, 'T shirt 2XL', 15, 1, 12000, 0, 12000, 1, NULL, '2025-02-13'),
(389, 2, 1, 1, 'DTF TLS couple', NULL, 1, 10000, 0, 10000, 1, NULL, '2025-02-13'),
(390, 2, 1, 3, 'T shirt Itachi', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-02-13'),
(391, 2, 1, 3, 'T shirt Brooklyne v2', NULL, 1, 29000, 29000, 0, 1, NULL, '2025-02-13'),
(392, 2, 1, 3, 'T shirt TLS', NULL, 1, 22000, 22000, 0, 1, NULL, '2025-02-14'),
(393, 2, 1, 3, 'T shirt TLS 2XL', NULL, 1, 23000, 23000, 0, 1, NULL, '2025-02-14'),
(394, 2, 1, 1, 'T shirt rose poudré', NULL, 2, 10000, 0, 20000, 1, NULL, '2025-02-14'),
(395, 2, 1, 1, 'DTF with God', NULL, 1, 10000, 0, 10000, 1, NULL, '2025-02-14'),
(396, 6, 1, 1, 'UV DTF naman i Hasina', NULL, 1, 20000, 0, 20000, 1, NULL, '2025-02-14'),
(397, 2, 1, 3, 'T shirt pingouin', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-02-14'),
(398, 2, 1, 3, 'T shirt with God', NULL, 2, 20000, 40000, 0, 1, NULL, '2025-02-15'),
(399, 6, 1, 3, 'Autocollatn naman i Hsn', NULL, 24, 1000, 24000, 0, 1, NULL, '2025-02-15'),
(400, 2, 1, 1, 'Autocollant naman i Hsn', NULL, 1, 20000, 0, 20000, 1, NULL, '2025-02-21'),
-- (401, 2, 1, 3, 'Autocollant naman\'i Hasina', NULL, 22, 1000, 22000, 0, 1, NULL, '2025-02-24'),
(402, 2, 1, 3, 't shirt Fredson', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-02-27'),
(403, 2, 1, 3, 't shirt Rna Dev Fredson', NULL, 1, 20000, 20000, 0, 1, NULL, '2025-02-27'),
(404, 2, 1, 3, 'avance t shirt publithings ( total : 756 000ar)', NULL, 1, 383500, 383500, 0, 1, NULL, '2025-02-27'),
(405, 2, 1, 1, 't shirt blanc Fredson', 15, 2, 10000, 0, 20000, 1, NULL, '2025-03-01'),
(406, 2, 1, 1, 't shirt publithings S', 15, 2, 9000, 0, 18000, 1, NULL, '2025-03-01'),
(407, 2, 1, 1, 'DTF Fredson + publithings', 9, 1, 43000, 0, 43000, 1, NULL, '2025-03-01'),
(408, 2, 1, 1, 't shir pour publithings', 15, 28, 10000, 0, 280000, 1, NULL, '2025-03-03'),
(409, 2, 1, 1, 'stock t shirt', 15, 6, 10000, 0, 60000, 1, NULL, '2025-03-03'),
(410, 2, 1, 1, 'parking moto', 15, 1, 500, 0, 500, 1, NULL, '2025-03-03'),
(411, 2, 1, 3, 'RAP t shirt publithings', NULL, 1, 372500, 372500, 0, 1, NULL, '2025-03-06'),
(412, 2, 1, 1, 'UV DTF hasina', 18, 1, 20000, 0, 20000, 1, NULL, '2025-03-06'),
(413, 2, 1, 3, 'autocollant Josia et Tiavina', NULL, 7, 1000, 7000, 0, 1, NULL, '2025-03-09'),
(414, 2, 1, 1, 't shirt bleu ciel', 15, 1, 10000, 0, 10000, 1, NULL, '2025-03-08'),
(415, 6, 1, 3, 'Autocollant naman i Hasina', NULL, 9, 1000, 9000, 0, 1, NULL, '2025-03-14'),
(416, 2, 1, 3, 't shirt music + piano', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-03-15'),
(417, 2, 1, 1, 'DTF piano + Hsn', 9, 1, 10000, 0, 10000, 1, NULL, '2025-03-14'),
(418, 2, 1, 1, 'Autocollant Antso', 18, 1, 20000, 0, 20000, 1, NULL, '2025-03-14'),
(419, 2, 1, 1, 'DTF maillot ligue', 18, 1, 10000, 0, 10000, 1, NULL, '2025-03-17'),
(420, 6, 1, 3, 'Maillot Popota', NULL, 1, 8000, 8000, 0, 1, NULL, '2025-03-20'),
(421, 2, 1, 1, 'UV DTF fiara', 18, 1, 20000, 0, 20000, 1, NULL, '2025-03-20'),
(422, 2, 1, 3, 'autocollant fiara jovena', NULL, 15000, 1, 15000, 0, 1, NULL, '2025-03-20'),
(423, 2, 1, 1, 'DTF maillot  5m54', 9, 1, 127000, 0, 127000, 1, NULL, '2025-03-26'),
(424, 2, 1, 3, 'autocollant antso', NULL, 10, 1000, 10000, 0, 1, NULL, '2025-03-30'),
(425, 6, 1, 3, 'Boot in Christ Hasina', NULL, 1, 7000, 7000, 0, 1, NULL, '2025-04-02'),
(426, 6, 1, 1, 'T Shirt XL', 15, 1, 11000, 0, 11000, 1, NULL, '2025-04-01'),
(427, 6, 1, 1, 'T shirt 2XL', 15, 1, 12000, 0, 12000, 1, NULL, '2025-04-01'),
(428, 2, 1, 1, 'DTF Tiavina', 9, 1, 10000, 0, 10000, 1, NULL, '2025-04-02'),
(429, 2, 1, 3, 'T shirt Peaugot 306', NULL, 1, 26000, 26000, 0, 1, NULL, '2025-04-02'),
(430, 2, 1, 3, 'T shirt Vacation Summer', NULL, 1, 27000, 27000, 0, 1, NULL, '2025-04-02'),
(431, 2, 1, 3, 't shirt jujtsu + livai  ( RAP)', NULL, 1, 25000, 25000, 0, 1, NULL, '2025-04-03'),
(432, 6, 1, 1, 'autocollant pollaroid', 18, 1, 20000, 0, 20000, 1, NULL, '2025-04-03'),
(433, 6, 1, 3, 'DTF manjakaray', NULL, 1, 5000, 5000, 0, 1, NULL, '2025-04-04'),
(434, 6, 1, 3, 'autocollant pollaroid', NULL, 1, 1500, 1500, 0, 1, NULL, '2025-04-04'),
(435, 2, 1, 1, 'DTF maillot + ghibli + programmer', 9, 1, 10000, 0, 10000, 1, NULL, '2025-04-04'),
(436, 2, 1, 3, 'autocollant mpianatra Rna Dev', NULL, 5, 1000, 5000, 0, 1, NULL, '2025-04-05'),
(437, 2, 1, 3, 'Autocollant Josia', NULL, 4, 1000, 4000, 0, 1, NULL, '2025-04-05'),
(438, 2, 1, 1, 'dtf Flash Gang', 9, 1, 10000, 0, 10000, 1, NULL, '2025-04-09'),
(439, 6, 1, 3, 'maillot ligue', NULL, 28, 7000, 196000, 0, 1, NULL, '2025-04-10'),
(440, 2, 1, 3, 't shirt fete des mere', NULL, 2, 25000, 50000, 0, 1, NULL, '2025-05-13'),
(441, 2, 1, 3, 'test de remunératuib test de remunératuib test de remunératuib test de remunératuib test de remunératuib', NULL, 1, 80000, 80000, 0, 1, NULL, '2025-07-22'),
(442, 17, 1, 3, 'montre', NULL, 11, 3000, 33000, 0, 1, NULL, '2025-07-27'),
(443, 5, 1, 1, 'Paiement salaire fixe - Eliot HERILANTO - 8/2025', NULL, 1, 1000, 0, 1000, 1, '2025-08-14 11:31:25', '2025-08-14'),
(444, 2, 1, 1, 'Paiement salaire fixe - Eliot HERILANTO - 8/2025', NULL, 1, 1000, 0, 1000, 1, '2025-08-14 12:12:38', '2025-08-14'),
(445, 2, 1, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - août 2025', NULL, 1, 100000, 0, 100000, 1, NULL, '2025-08-31'),
(446, 5, 1, 1, 'Paiement salaire Eliot HERILANTO - septembre 2025', NULL, 1, 100, 0, 100, 1, '2025-09-03 08:12:00', '2025-09-03'),
(447, 5, 1, 1, 'Paiement salaire Eliot HERILANTO - septembre 2025', NULL, 1, 70000, 0, 70000, 1, '2025-09-14 18:11:22', '2025-09-06'),
(448, 5, 1, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-14 17:53:23', '2025-09-14'),
(449, 5, 1, 1, 'Paiement salaire Hasina Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 5666, 0, 5666, 1, '2025-09-15 15:32:09', '2025-09-14'),
(450, 5, 1, 1, 'Paiement salaire Eliot HERILANTO - septembre 2025', NULL, 1, 70001, 0, 70001, 1, '2025-09-17 18:21:18', '2025-09-15'),
(451, 5, 2, 1, 'Paiement salaire Hasina Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 5666, 0, 5666, 1, NULL, '2025-09-15'),
(452, 5, 1, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-16 04:55:56', '2025-09-16'),
(453, 5, 1, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-16 15:26:23', '2025-09-16'),
(454, 5, 2, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-16 15:56:39', '2025-09-16'),
(455, 5, 2, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-17 16:21:10', '2025-09-17'),
(456, 5, 1, 1, 'Paiement salaire Rindra Ny Aina RAMIANDRISOA - septembre 2025', NULL, 1, 90000, 0, 90000, 1, '2025-09-17 17:02:21', '2025-09-17'),
(457, 5, 1, 1, 'Paiement salaire Eliot HERILANTO - août 2025', NULL, 1, 100000, 0, 100000, 1, NULL, '2025-09-17'),
(458, 5, 1, 1, 'Paiement salaire Eliot HERILANTO - septembre 2025', NULL, 1, 70000, 0, 70000, 1, '2025-09-18 06:59:01', '2025-09-18'),
(459, 2, 1, 1, 'Paiement salaire faharoa olona - septembre 2025', NULL, 1, 200000, 0, 200000, 1, NULL, '2025-09-25');

-- --------------------------------------------------------

--
-- Structure de la table `cash_movement_types`
--

CREATE TABLE `cash_movement_types` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `movement` int(11) NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `cash_movement_types`
--

INSERT INTO `cash_movement_types` (`id`, `name`, `movement`, `project_id`) VALUES
(1, 'Charge', 7, 1),
(2, 'Autre dépense', 5, 1),
(3, 'Vente', 15, 1),
(4, 'Aide', 15, 1);

-- --------------------------------------------------------

--
-- Structure de la table `cash_registers`
--

CREATE TABLE `cash_registers` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `created_by` bigint(20) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `cash_registers`
--

INSERT INTO `cash_registers` (`id`, `name`, `project_id`, `created_by`) VALUES
(1, 'Tana', 1, 1),
(2, 'Tamatave', 1, 1);

-- --------------------------------------------------------

--
-- Structure de la table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(2, '2024_08_21_133105_create_users_table', 1),
(3, '2024_08_21_133124_create_project_types_table', 1),
(4, '2024_08_21_133133_create_projects_table', 1),
(5, '2024_08_21_133139_create_products_table', 1),
(6, '2024_08_21_133201_create_suppliers_table', 1),
(7, '2024_08_21_133224_create_cash_movement_types_table', 1),
(8, '2024_08_21_133233_create_roles_table', 1),
(9, '2024_08_21_133242_create_cash_registers_table', 1),
(10, '2024_08_21_133257_create_project_user_roles_table', 1),
(11, '2024_08_21_133309_create_supplier_products_table', 1),
(12, '2024_08_21_133319_create_cash_movements_table', 1),
(13, '2024_08_21_140217_create_v_active_cash_movements_view', 1),
(14, '2024_08_21_140250_create_v_active_project_user_roles_view', 1),
(15, '2024_08_21_140303_create_v_active_projects_view', 1),
(16, '2024_08_21_140315_create_v_active_projects_lib_view', 1),
(17, '2024_08_21_140326_create_v_active_projects_lib_all_view', 1),
(18, '2024_08_21_140336_create_v_cash_movements_lib_view', 1),
(19, '2024_08_21_140349_create_v_cash_registers_flow_view', 1),
(20, '2024_08_21_140400_create_v_cash_registers_flow_lib_view', 1),
(21, '2024_08_21_140410_create_v_projects_flow_view', 1),
(22, '2024_08_21_140421_create_v_supplier_products_active_view', 1),
(23, '2024_08_21_140433_create_v_suppliers_active_view', 1),
(24, '2024_08_21_140443_create_v_suppliers_with_json_products_view', 1),
(25, '2024_08_21_140452_create_v_suppliers_with_products_view', 1),
(26, '2024_09_03_143741_create_profils_table', 1),
(27, '2024_09_03_144456_create_project_user_profil_table', 1),
(28, '2024_09_03_145116_create_v_active_project_user_profils', 1),
(29, '2024_09_03_145138_create_v_project_with_user_profils', 1),
(30, '2024_09_04_140513_create_v_users_with_roles_view', 1),
(31, '2024_09_05_071427_create_task_columns_table', 1),
(32, '2024_09_05_071722_create_task_cards_table', 1),
(33, '2024_09_05_072018_create_task_card_attachments_table', 1),
(34, '2024_09_05_072230_create_task_card_comments_table', 1),
(35, '2024_09_05_072419_create_task_card_members_table', 1),
(36, '2024_09_05_072804_create_v_active_task_card_attachments_view', 1),
(37, '2024_09_05_072817_create_v_active_task_card_comments_view', 1),
(38, '2024_09_05_072829_create_v_active_task_card_members_view', 1),
(39, '2024_09_05_072843_create_v_active_task_cards_view', 1),
(40, '2024_09_05_072851_create_v_active_task_columns_view', 1),
(41, '2024_09_05_072905_create_v_nb_task_column_in_project_view', 1),
(42, '2024_09_05_072922_create_v_project_user_not_in_card_view', 1),
(43, '2024_09_05_072957_create_v_project_user_not_in_card_lib_view', 1),
(44, '2024_09_05_073019_create_v_task_card_comment_lib_view', 1),
(45, '2024_09_05_073042_create_v_task_card_attachments_lib_view', 1),
(46, '2024_09_05_073050_create_v_task_card_comments_lib_view', 1),
(47, '2024_09_05_073122_create_v_task_card_full_info_view', 1),
(48, '2024_09_05_073138_create_v_task_card_members_lib_view', 1),
(49, '2024_09_05_073150_create_v_task_cards_global_info_view', 1),
(50, '2024_09_05_073219_create_v_task_column_with_nb_cards_view', 1),
(51, '2024_09_05_073253_create_v_task_columns_global_info_view', 1),
(52, '2024_09_05_080557_create_password_resets_table', 1),
(53, '2024_09_05_080611_create_v_active_password_resets_view', 1),
(54, '2024_09_13_071429_create_v_task_card_lib_view', 1),
(55, '2024_09_13_072724_create_v_users_with_profil_in_project_view', 1),
(56, '2024_10_02_055403_add_fcm_token_to_users_table', 1),
(57, '2024_10_02_074219_replace_v_task_card_members_lib_view', 1),
(58, '2024_10_02_082929_create_notifications_table', 1),
(59, '2024_10_02_132717_create_v_notifications_lib_view', 1),
(60, '2024_10_14_083804_create_offers_table', 1),
(61, '2024_10_14_083844_create_offer_details_table', 1),
(62, '2024_10_14_090754_create_v_offers_full_info_view', 1),
(63, '2024_10_21_064235_create_orders_table', 1),
(64, '2024_10_21_064544_create_v_orders_full_info_view', 1),
(65, '2024_10_23_112137_create_v_all_months_index', 1),
(66, '2024_10_23_112201_create_v_all_cash_movements_year', 1),
(67, '2024_10_23_112223_create_v_init_cash_movement_dashboard', 1),
(68, '2024_10_23_112239_create_v_cash_movements_dashboard', 1),
(69, '2024_10_23_112252_create_v_project_init_count', 1),
(70, '2024_10_23_112302_create_v_nb_orders_in_project', 1),
(71, '2024_10_23_112358_create_v_nb_members_in_project', 1),
(72, '2025_05_28_122358_create_view_active_projects_with_users', 2),
(73, '2025_06_28_063634_update_task_card_responsible_members_table', 3),
(74, '2025_07_10_110621_create_training_types_table', 4),
(75, '2025_07_16_123658_create_training_table', 4),
(76, '2025_07_16_082327_create_remuneration_table', 5),
(77, '2025_07_31_115236_create_students_table', 6),
(78, '2025_08_06_184625_make_avantages_nullable_in_training_table', 7),
(79, '2025_08_11_070720_alter_students_nullable_fields', 8),
(80, '2025_08_02_134332_create_remuneration_type_table', 9),
(81, '2025_08_03_075133_add_remuneration_type_id_to_projects_table', 9),
(82, '2025_08_04_191200_create_remunerations_fixes_table', 9),
(83, '2025_08_08_164330_add_cash_movement_id_to_remunerations_fixes_table', 9),
(84, '2025_08_16_155350_create_salaire_fixe_table', 10),
(85, '2025_08_23_142345_create_salaire_fixes_table', 11),
(86, '2025_08_11_084057_create_student_training_table', 12),
(87, '2025_09_03_180522_add_project_id_to_training_table', 12),
(88, '2025_09_05_094510_create_trainer_training_table', 13),
(89, '2025_09_26_080956_add_catalogue_and_nom_to_projects_table', 14);

-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` varchar(255) NOT NULL,
  `is_read` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `offers`
--

CREATE TABLE `offers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `offers`
--

INSERT INTO `offers` (`id`, `title`) VALUES
(1, 'Mini'),
(2, 'Premium'),
(3, 'Max');

-- --------------------------------------------------------

--
-- Structure de la table `offer_details`
--

CREATE TABLE `offer_details` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `offer_id` bigint(20) UNSIGNED NOT NULL,
  `label` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `offer_details`
--

INSERT INTO `offer_details` (`id`, `offer_id`, `label`) VALUES
(1, 1, 'Limité à 5 membres'),
(2, 1, '1 caisse'),
(3, 2, 'Limité à 15 membres'),
(4, 2, 'moins de 3 caisses'),
(5, 3, 'Aucune limite de membre'),
(6, 3, 'Aucune limite de caisse');

-- --------------------------------------------------------

--
-- Structure de la table `orders`
--

CREATE TABLE `orders` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `member_id` bigint(20) UNSIGNED NOT NULL,
  `client_name` varchar(100) NOT NULL,
  `contact` varchar(20) NOT NULL,
  `delivery_date` date DEFAULT NULL,
  `location` varchar(150) NOT NULL,
  `is_paid` tinyint(1) NOT NULL DEFAULT 0,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `notice` varchar(100) DEFAULT NULL,
  `products` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`products`)),
  `created_at` datetime NOT NULL,
  `total_price` double(15,2) UNSIGNED NOT NULL,
  `state` int(11) NOT NULL DEFAULT 5,
  `client_facebook_link` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `password_resets`
--

INSERT INTO `password_resets` (`id`, `user_id`, `token`, `expires`) VALUES
(1, 2, 'cec4d6f38f81f597f34082ad18cbb6356641fff9cbb08fcfa1502c7c2c0c96d6f77d023e5fd4133ed8de223cbc750791b475', NULL),
(2, 3, 'c6ece508af814be37c1c9af0492833eed9fd1cf61ec5af3ad0357abc3d8d9a6c5cf41ac8b3729a2404ec0adf855c6bce1bcb', NULL),
(3, 4, '862e6c1f80f828ef10e6d654069716a4bfd361a3ff2266b0e5fdea81205c16293ada0a77eee9aa3b61439b3967d91a856b28', NULL),
(4, 5, '75f1360ec0d848f5d5537885fe05e44b6e206e8094df8b1638df49ee455752f7d16317b734ff0e040173389b8db3e2cd2619', NULL),
(5, 6, 'b94c26d45429f133332de3c8f7560a0de6ba61673f13224629430626a6c7c156f207cd9173853934ed5cd197e2501b78dec4', NULL),
(6, 7, '6974c05780c1c245459804150589693f7ac23c9d0d3f0a94ae21dcd7d45793b404044cbfe5b27e8bf2119adcb0b0833624a1', NULL),
(7, 7, 'd7d91ad763dc6035d620d5f00fa1f9069e5d7bbaf771cdde2061f114300e9622fae9034bd7a5911e34daeb98a6cfba46a54b', NULL),
(8, 8, 'd2e08dfcae8b8b67a875bddd4c6476ac339d59d4cd7b658a5176f61545b001e8d9e9ddde79efa3a56da1351d36325efac7b3', NULL),
(9, 9, '19ff4a9d89e2449fbc356844a5ce4f0bc1c0c369e889d64d7d8c7ae19d76a674dcf850d54c334069db147d9acccd48703994', NULL),
(10, 10, '675f921015c12ade1a825a795109cc3ab91436d7c7d6c87d1b0b22e4a084ac4c2ba690426c9c957162e88dd7871a83083221', NULL),
(11, 11, 'c92317790d0d6d22b6b2f02539832148d2c13b96e29c7a2c0eeff70cb1df9479e5b0502fe1e0f7298943b8b3ac12a9fedb82', NULL),
(12, 12, '29a93103ca0c23b52a5f2dfe1a602eb959899f2eff70b82e8c51833a801b2fb7cc133d53792d507d9fe2319e18a9f2c388b4', NULL),
(13, 2, 'e15bb6833a5b9704c2307a527f64da9b7ac0c376dee49e2f597d5d318299bc7ca65f5d18b19fa0d529d6a576b25b2ac5c095', NULL),
(14, 2, '195567d1d8338e033543ef1696a7f6e565a1cdf5bca3ec05213d5861f9fc9aa42fc3ccc03fa07e266a502cf67eed532fef4a', NULL),
(15, 13, '6e43bbea2699b4e9d4598c94dd08797edb3eeb490b10b210f9d5a689bc4ad3906a00c7bde55b0625d108424abf17d61af5db', NULL),
(16, 14, '16d3de83b9c33a5375c631dea5c4b9aaabc90778192e038e38fb7b1dcd2f961edd9a866769e3fc19cf0dfd7935a38c66b176', NULL),
(17, 15, '154a088d0c981345b30062c5bfef477b1ec94060d1bd97d62b4b4088bc8e97d5eae3f062ebcb675d8845be3b839e8e4c6a5f', NULL),
(18, 16, '6fa7e7b0d249cf7d583f4c4a45141dd0b4790c5dc56c85752d97161b77c986778253c0760b9a4ba2caed8126e0f9050e7bfa', NULL),
(19, 4, 'f7d56931d82cd1b3de556dea2e638d4eeb47fd5586fbc092eb974fc994a1a6b136b03c82b27316cddbc14251f9f9e79a530d', NULL),
(20, 17, '191766f4539804605b96104c603f46c1023fd383e21e65cf028ec1f0885a2520326efe0519d1fb8430104869b6232b738e69', NULL),
(21, 2, 'c12d4916a8a77d6aa224c430fd712cf1895d2c49fe79f2c887a57abd5ac0bf802c2fc86cc0216fd4b370eea3a00859f5c02c', NULL),
(22, 2, '29c14ded6a0a786f2a06c5346d213ab26d8d0da9eeaa249ab95fd914cfb5913f8dd37bafc91abade490db7d3561b81f845eb', NULL),
(23, 5, '33a225a8d8a770e4b03c901f0b96e779f82c9cce7e9baa0ab419027f949d3d875069b8fec64b03394c2f251173552fa559bb', NULL),
(24, 2, '934fb8b2a205ce88bc8dfcd13d2db653d408af6d871f07037c454438a9e87be149bce1bb9d13cc59995b0ab3976def2aa012', NULL),
(25, 18, 'e31148179c47c0581da080321edb465de682c967c2e555f8e8bd3002110a586d2b0418f0caa9961aba4bf47a1d519f6468d7', NULL),
(26, 2, 'c00f1f7a03876103dd8e4e681c66a81e6296a6142372eb42447d95400a3686d62aa87c39fc37f2d43dc89e72d469fb9ed224', NULL),
(27, 2, '7121cee40a071ee4a79baaab23c267e0a10ef184d74ad2c774488b96a39d83b5e5bb05b7272ec10c4e1a1758e10d6c7a48e9', NULL),
(28, 4, '03cf79c9fc40c0c37362d85376c90f203242274be262b1fb3ebe6df5248ffc7dac7fe22bfe4dbb10417619ae7832e5376616', NULL),
(29, 4, 'b5842e7376b2846c353b2dff01412fec16aca40ef7bbb885117773a8f46cb229c5aa356248cf4e90a136a8273c6c2a2490aa', NULL),
(30, 19, '64c3f4ee5278491f7d33c01ad726b1f2882253f0c0023d6baaf20a770f96eaf744c6527fccbbde9ef10fb212fc636bf0a959', NULL),
(31, 20, '8b0cbee83ebff9db095242bfaeeb12e44cd746cb1626cdfb4c645cada3c91c93927de77f01aae2c6957a99eecbfab1434168', NULL),
(32, 20, 'a4305f45f25970aedaed68c16344fc348cbf3f530e2ed08e39ecce6313e2058b953dd6c909a2bd6b6c60abb7c7fc4a2113f3', NULL),
(33, 21, '89948bfd458e146dbb58f74ff3c2368025011bba3cd12ea9c4fcf50e946e73ad0e9813ff7e3211143b921416183db3e10df3', NULL),
(34, 2, '70f2c088ed487382d6fe6c17e9ea0589ba850bab993a19f844edb97c046f8298d065a3fe025eba9a624c643baf1252f2dae5', NULL),
(35, 22, 'be35e3e2ed7c649edc4a92cf9fc649cad5da8dfb08306285493d956eca84d4126ab5a944a30efd4757a9e3513f9e4f4bde43', NULL),
(36, 22, '8e618b760ce141b1f4fc3f02511d4c0a6f7ebbcee28d06e62b2ab3367671be83352a0008ac3cde19f60f340137cbab92b19e', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Structure de la table `products`
--

CREATE TABLE `products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `products`
--

INSERT INTO `products` (`id`, `project_id`, `name`) VALUES
(1, 1, 'Prise'),
(2, 1, 'DTF'),
(3, 1, 'Polo'),
(4, 1, 'Mannequin'),
(5, 1, 'T-shirt'),
(6, 1, 'Machine de transfert'),
(7, 1, 'Robe'),
(8, 1, 'UV DTF'),
(9, 1, 'Mug'),
(10, 1, 'Sweat'),
(11, 1, 'Sachet personnalisé');

-- --------------------------------------------------------

--
-- Structure de la table `profils`
--

CREATE TABLE `profils` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(35) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `profils`
--

INSERT INTO `profils` (`id`, `name`) VALUES
(1, 'Administrateur'),
(2, 'Utilisateur'),
(3, 'Personnel Administratif');

-- --------------------------------------------------------

--
-- Structure de la table `projects`
--

CREATE TABLE `projects` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `client_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `an_bolean_catalogue` tinyint(1) NOT NULL DEFAULT 0,
  `catalogue_name` varchar(100) DEFAULT NULL,
  `project_type_id` bigint(20) UNSIGNED NOT NULL,
  `remuneration_type_id` bigint(20) UNSIGNED DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `projects`
--

INSERT INTO `projects` (`id`, `client_id`, `name`, `description`, `an_bolean_catalogue`, `catalogue_name`, `project_type_id`, `remuneration_type_id`, `deleted_at`) VALUES
(1, 1, 'Impression\'eko', '<p>Personnalisation d\'objets: t-shirt, sweat, autocollant</p>', 1, 'impression-eko', 2, 2, NULL),
(2, 2, 'Test', '<p>Projet de test</p>', 0, NULL, 2, NULL, '2025-06-03 07:21:46'),
(3, 2, 'Test 2', '<p>test 2</p>', 0, NULL, 2, NULL, '2025-06-03 07:21:51'),
(4, 5, 'Focus', '<p>test</p>', 0, NULL, 1, NULL, NULL),
(5, 5, 'teste', '<p>test</p>', 0, NULL, 2, NULL, NULL),
(6, 5, 'test', '<p>test</p>', 0, NULL, 2, NULL, NULL),
(7, 5, 'test', '<p>test</p>', 0, NULL, 1, NULL, NULL),
(8, 5, 'pro', '<p>pro</p>', 0, NULL, 1, NULL, NULL),
(9, 5, 'kbk', '<p>jj</p>', 0, NULL, 1, NULL, '2025-06-09 07:47:41'),
(10, 5, 'jjj', '<ul><li>knllnln</li></ul>', 0, NULL, 1, NULL, '2025-06-04 14:37:17'),
(11, 2, 'Rna Dev', '<p>Institut de formation</p>', 0, NULL, 1, NULL, '2025-06-27 11:01:03'),
(12, 5, 'eliot', '<p>ze</p>', 0, NULL, 2, NULL, '2025-06-06 17:09:17'),
(13, 5, 'rakotbe', '<p>formation by rakotobe</p>', 0, NULL, 1, NULL, NULL),
(14, 6, 'test', '<p>sdqsd</p>', 0, NULL, 1, NULL, NULL),
(15, 2, 'Rna Dev', '<p>Prestration de service informatique</p>', 0, NULL, 1, NULL, '2025-06-27 13:25:37'),
(16, 2, 'Rna Dev', '<p>Prestation de service informatique</p>', 0, NULL, 1, NULL, NULL),
(17, 4, 'test5', '<p>vev</p>', 0, NULL, 1, 1, NULL),
(18, 2, 'test 1 form', '<p>test 1 form desc</p>', 0, NULL, 1, NULL, '2025-08-29 13:27:35'),
(19, 2, 'Test pour rémuneration Boutique', '<p>descriptoin o</p>', 0, NULL, 2, 1, '2025-09-03 06:38:04'),
(20, 5, 'NEWS', '<p>rrr</p>', 0, NULL, 1, 1, NULL),
(21, 2, 'Test boutique', '<p>Test boutique214</p><p>123</p>', 0, NULL, 2, 1, '2025-09-25 06:42:39'),
(22, 2, 'Test formation', '<p>TEst formation</p>', 0, NULL, 1, 1, '2025-09-04 12:38:12'),
(23, 2, '2 form', '<p>a</p>', 0, NULL, 1, 1, NULL),
(24, 4, 'DEMONSTRATION', '<p>test</p>', 0, NULL, 1, 1, NULL),
(25, 4, 'DEMONSTRATION1', '<p>DEMONSTRATION</p>', 0, NULL, 1, 1, NULL),
(26, 2, 'test indray', '<p>boutique ihany o</p>', 0, NULL, 2, 1, '2025-09-26 07:53:33');

-- --------------------------------------------------------

--
-- Structure de la table `project_types`
--

CREATE TABLE `project_types` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `project_types`
--

INSERT INTO `project_types` (`id`, `name`) VALUES
(1, 'Formation'),
(2, 'Boutique');

-- --------------------------------------------------------

--
-- Structure de la table `project_user_profils`
--

CREATE TABLE `project_user_profils` (
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `profil_id` int(10) UNSIGNED NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `project_user_profils`
--

INSERT INTO `project_user_profils` (`user_id`, `project_id`, `profil_id`, `deleted_at`) VALUES
(1, 1, 1, NULL),
(2, 1, 1, NULL),
(2, 15, 1, NULL),
(2, 16, 1, NULL),
(2, 18, 1, NULL),
(2, 19, 1, NULL),
(2, 21, 1, NULL),
(2, 22, 1, NULL),
(2, 23, 1, NULL),
(2, 26, 1, NULL),
(3, 1, 2, NULL),
(4, 1, 1, NULL),
(4, 17, 1, NULL),
(4, 24, 1, NULL),
(4, 25, 1, NULL),
(5, 1, 1, NULL),
(5, 20, 1, NULL),
(6, 1, 1, NULL),
(7, 1, 1, '2025-05-19 05:29:26'),
(8, 1, 1, '2025-05-19 05:30:52'),
(9, 1, 1, '2025-05-27 05:25:23'),
(10, 1, 2, NULL),
(11, 1, 2, NULL),
(12, 1, 2, NULL),
(13, 16, 1, NULL),
(14, 16, 1, NULL),
(15, 16, 3, '2025-07-03 13:43:19'),
(16, 16, 3, '2025-07-19 08:50:53'),
(17, 1, 1, NULL),
(18, 21, 1, NULL),
(19, 25, 3, NULL),
(20, 1, 2, NULL),
(21, 1, 2, NULL),
(22, 1, 2, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `project_user_roles`
--

CREATE TABLE `project_user_roles` (
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `role_id` bigint(20) UNSIGNED NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `project_user_roles`
--

INSERT INTO `project_user_roles` (`project_id`, `user_id`, `role_id`, `deleted_at`) VALUES
(1, 1, 1, NULL),
(1, 1, 3, NULL),
(1, 2, 1, NULL),
(1, 3, 4, NULL),
(1, 4, 1, NULL),
(1, 5, 1, NULL),
(1, 6, 1, NULL),
(1, 7, 1, '2025-05-19 05:29:26'),
(1, 8, 1, '2025-05-19 05:30:52'),
(1, 9, 2, '2025-05-27 05:25:23'),
(1, 9, 3, '2025-05-27 05:25:23'),
(1, 10, 4, NULL),
(1, 11, 4, NULL),
(1, 12, 4, NULL),
(1, 17, 4, NULL),
(1, 20, 4, NULL),
(1, 21, 4, NULL),
(1, 22, 4, NULL),
(2, 2, 1, NULL),
(3, 2, 1, NULL),
(4, 5, 1, NULL),
(5, 5, 1, NULL),
(6, 5, 1, NULL),
(7, 5, 1, NULL),
(8, 5, 1, NULL),
(9, 5, 1, NULL),
(10, 5, 1, NULL),
(11, 2, 1, NULL),
(12, 5, 1, NULL),
(13, 5, 1, NULL),
(14, 6, 1, NULL),
(15, 2, 1, NULL),
(16, 2, 1, NULL),
(16, 2, 5, NULL),
(16, 13, 3, NULL),
(16, 14, 3, NULL),
(16, 14, 5, NULL),
(16, 15, 5, '2025-07-03 13:43:19'),
(16, 16, 5, '2025-07-19 08:50:53'),
(17, 4, 1, NULL),
(17, 4, 5, '2025-07-10 12:40:01'),
(18, 2, 1, NULL),
(19, 2, 1, NULL),
(20, 5, 1, NULL),
(21, 2, 1, NULL),
(21, 18, 1, NULL),
(22, 2, 1, NULL),
(23, 2, 1, NULL),
(24, 4, 1, NULL),
(25, 4, 1, NULL),
(25, 19, 5, NULL),
(26, 2, 1, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `remunerations`
--

CREATE TABLE `remunerations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `remunerations`
--

INSERT INTO `remunerations` (`id`, `user_id`, `created_at`, `updated_at`) VALUES
(2, 2, '2025-07-22 12:52:45', '2025-07-22 12:52:45'),
(9, 4, '2025-06-30 23:00:00', '2025-06-30 23:00:00'),
(11, 5, '2025-06-30 23:00:00', '2025-06-30 23:00:00');

-- --------------------------------------------------------

--
-- Structure de la table `remunerations_fixes`
--

CREATE TABLE `remunerations_fixes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `year` int(11) NOT NULL,
  `month` int(11) NOT NULL,
  `salaire` int(11) DEFAULT NULL,
  `prime` int(11) NOT NULL DEFAULT 0,
  `penalite` int(11) NOT NULL DEFAULT 0,
  `salaire_total` int(11) DEFAULT NULL,
  `status` tinyint(1) NOT NULL DEFAULT 0,
  `cash_movement_id` int(10) UNSIGNED DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `remunerations_fixes`
--

INSERT INTO `remunerations_fixes` (`id`, `user_id`, `project_id`, `year`, `month`, `salaire`, `prime`, `penalite`, `salaire_total`, `status`, `cash_movement_id`, `created_at`, `updated_at`) VALUES
(1, 17, 1, 2025, 8, 100000, 0, 0, 100000, 1, 457, '2025-08-14 10:30:28', '2025-09-17 17:22:36'),
(2, 5, 1, 2025, 8, 1000000, 1500, 2000, 999500, 0, NULL, '2025-08-14 10:43:43', '2025-08-14 10:49:53'),
(3, 2, 1, 2025, 8, 100000, 0, 0, 100000, 1, 445, '2025-08-31 12:32:16', '2025-08-31 12:32:18'),
(4, 17, 1, 2025, 9, 70000, 0, 0, 70000, 0, NULL, '2025-09-03 05:52:25', '2025-09-18 05:59:04'),
(5, 2, 1, 2025, 9, 90000, 0, 0, 90000, 0, NULL, '2025-09-14 16:52:46', '2025-09-17 16:02:22'),
(6, 6, 1, 2025, 9, 5666, 0, 0, 5666, 1, 451, '2025-09-14 17:10:34', '2025-09-15 14:52:46'),
(7, 21, 1, 2025, 9, 200000, 0, 0, 200000, 1, 459, '2025-09-25 06:00:30', '2025-09-25 06:00:34');

-- --------------------------------------------------------

--
-- Structure de la table `remuneration_type`
--

CREATE TABLE `remuneration_type` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `remuneration_type`
--

INSERT INTO `remuneration_type` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'fixe', '2025-08-14 09:56:19', '2025-08-14 09:56:19'),
(2, 'variable', '2025-08-14 09:56:19', '2025-08-14 09:56:19');

-- --------------------------------------------------------

--
-- Structure de la table `roles`
--

CREATE TABLE `roles` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(35) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `roles`
--

INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'Manager'),
(2, 'Secrétaire'),
(3, 'Caissier'),
(4, 'Stagiaire'),
(5, 'Formateur');

-- --------------------------------------------------------

--
-- Structure de la table `salaire_fixes`
--

CREATE TABLE `salaire_fixes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `salaire` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `salaire_fixes`
--

INSERT INTO `salaire_fixes` (`id`, `user_id`, `project_id`, `salaire`, `created_at`, `updated_at`) VALUES
(1, 17, 1, 100000.00, '2025-08-29 18:15:15', '2025-08-29 18:15:15'),
(2, 2, 1, 100000.00, '2025-08-31 12:31:40', '2025-08-31 12:31:40'),
(3, 18, 21, 200000.00, '2025-09-03 05:41:07', '2025-09-03 05:41:07'),
(4, 17, 1, 50000.00, '2025-09-03 05:51:18', '2025-09-18 06:23:24'),
(5, 6, 1, 5666.00, '2025-09-03 06:00:07', '2025-09-03 06:00:07'),
(6, 2, 1, 90000.00, '2025-09-03 07:13:52', '2025-09-03 07:13:52'),
(7, 1, 1, 3000.00, '2025-09-17 17:21:35', '2025-09-17 17:21:35'),
(8, 20, 1, 100000.00, '2025-09-22 11:54:01', '2025-09-22 11:54:01'),
(9, 21, 1, 200000.00, '2025-09-22 11:56:32', '2025-09-22 11:56:32'),
(10, 5, 20, 2000.00, '2025-09-25 06:49:03', '2025-09-25 06:49:03');

-- --------------------------------------------------------

--
-- Structure de la table `students`
--

CREATE TABLE `students` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `last_name` varchar(255) NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `birth_date` date NOT NULL,
  `facebook_name` varchar(255) DEFAULT NULL,
  `facebook_link` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `remark` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `students`
--

INSERT INTO `students` (`id`, `project_id`, `last_name`, `first_name`, `birth_date`, `facebook_name`, `facebook_link`, `created_at`, `updated_at`, `deleted_at`, `phone`, `email`, `remark`) VALUES
(1, 16, 'RAKOTOKAPOAKA JEAN DOLPH', 'anarako indray ity ataoko lava be ity sa ahoana', '2025-08-06', 'Rna Dev', 'https://www.facebook.com/RnaDevInfo', '2025-08-07 10:45:44', '2025-08-07 10:54:41', '2025-08-07 10:54:41', NULL, NULL, NULL),
(2, 16, 'kjhjkhl', 'lkjh', '2025-08-09', NULL, NULL, '2025-08-07 10:56:27', '2025-08-07 10:56:35', '2025-08-07 10:56:35', NULL, NULL, NULL),
(3, 16, 'Zoky', 'Haja', '2025-08-11', 'Haja Zoky', NULL, '2025-08-11 07:27:57', '2025-08-11 07:29:04', '2025-08-11 07:29:04', NULL, NULL, NULL),
(4, 16, 'RAMIANDRISOA', 'Rindra Ny Aina', '1998-04-22', NULL, NULL, '2025-08-31 12:01:03', '2025-08-31 12:01:03', NULL, '+261346111263', 'rindranyainaramiandrisoa@gmail.com', NULL),
(5, 16, 'RAMIANDRISOA', 'Hasina Ny Aina', '2002-04-27', NULL, NULL, '2025-08-31 12:01:30', '2025-08-31 12:01:30', NULL, '+261346111263=1', 'hasina@yopmail.com', NULL),
(6, 16, 'ANDRIMANDIBISOA', 'Tsinjo', '1998-01-01', NULL, NULL, '2025-08-31 12:02:03', '2025-08-31 12:02:03', NULL, NULL, NULL, NULL),
(7, 16, 'RAMIANDRISOA', 'Rima', '1997-04-05', NULL, NULL, '2025-08-31 12:02:41', '2025-08-31 12:02:41', NULL, '+261346111269', 'rima@yopmail.com', NULL),
(8, 16, 'Ny', 'Avotra', '2025-09-18', NULL, NULL, '2025-09-04 11:09:58', '2025-09-04 11:09:58', NULL, '032 51 455 69', 'avotra@yopmail.com', NULL),
(9, 24, 'Boyd', 'Serena', '2008-01-02', 'Moana Mckee', 'Ut vero ut dolore cu', '2025-09-19 03:54:53', '2025-09-19 03:54:53', NULL, '+1 (335) 771-3093', 'kuwuret@yopmail.com', 'Ex aut aut eum sed m'),
(10, 25, 'Justice', 'Raya', '2001-03-03', 'Medge Melton', 'Est eu dicta optio', '2025-09-19 04:33:48', '2025-09-19 04:33:48', NULL, '+1 (108) 806-2868', 'tohax@yopmail.com', 'Est est sunt molesti'),
(11, 25, 'Burch', 'Orli', '1995-01-03', 'Gary Mullen', 'Est et nihil mollit', '2025-09-19 04:34:30', '2025-09-19 04:34:30', NULL, '+1 (542) 215-4225', 'vuhadup@yopmail.com', 'Ea incidunt nobis q');

-- --------------------------------------------------------

--
-- Structure de la table `student_training`
--

CREATE TABLE `student_training` (
  `student_id` bigint(20) UNSIGNED NOT NULL,
  `training_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `student_training`
--

INSERT INTO `student_training` (`student_id`, `training_id`, `created_at`, `updated_at`, `deleted_at`) VALUES
(5, 6, '2025-09-04 11:13:35', '2025-09-04 11:13:35', NULL),
(8, 5, '2025-09-04 11:09:58', '2025-09-04 11:09:58', NULL),
(8, 6, '2025-09-04 11:10:45', '2025-09-04 11:10:45', NULL),
(10, 8, '2025-09-19 04:34:48', '2025-09-19 04:34:48', NULL),
(11, 8, '2025-09-19 04:34:47', '2025-09-19 04:34:47', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `contact` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`contact`)),
  `opening_time` text DEFAULT NULL,
  `location` text DEFAULT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `contact`, `opening_time`, `location`, `project_id`, `deleted_at`) VALUES
(1, 'SANIFER', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Jumbo Ankorondrano', 1, NULL),
(2, 'GDC', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Andravoahangy', 1, NULL),
(3, 'Anto Textiles', '{\"phone\":\"034 49 798 22\",\"facebook_username\":\"Anto Textiles\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/Antotextilesmg\"}', NULL, 'Antanimena', 1, NULL),
(4, 'Tana Center', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Behoririka', 1, NULL),
(5, 'Gasy Gasy', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Soarano', 1, NULL),
(6, 'Print Box', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Tsiazotafo', 1, NULL),
(7, 'DTF Analakely', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Analakely', 1, NULL),
(8, 'Royal Machine', '{\"phone\":\"034 06 228 12\",\"facebook_username\":\"Royal Machine Inc.\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/RoyalmachineMadagascar\"}', NULL, 'Ambanidia', 1, NULL),
(9, 'You Print', '{\"phone\":null,\"facebook_username\":\"You Print\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/youprintslw\"}', NULL, 'Analakely, Analamahitsy', 1, NULL),
(10, 'Mug Tsaralalana', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Tsaralalana', 1, NULL),
(11, 'DTF Tamatatave 1', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Pres IStudio Tamatave', 1, NULL),
(12, 'Smart Print', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Besarety', 1, NULL),
(13, 'Hanitra Tamatave', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Personne physique', 1, NULL),
(14, '1re etage Shekina', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Behoririka', 1, NULL),
(15, 'Rinia Textiles', '{\"phone\":\"038 26 383 96\",\"facebook_username\":\"Rinia Textiles\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/profile.php?id=100070091567607\"}', NULL, 'Behoririka', 1, NULL),
(16, 'Good Izy', '{\"phone\":null,\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Analamahitsy', 1, NULL),
(17, 'Petadoko Packaging', '{\"phone\":\"038 78 465 73\",\"facebook_username\":\"Petadoko Packaging\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/profile.php?id=61556038906574\"}', NULL, 'Itaosy', 1, NULL),
(18, 'Direct Print', '{\"phone\":\"034 93 739 65\",\"facebook_username\":\"Direct Print Officiel\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/DirectPrint.Officiel\"}', NULL, 'Andravoahangy ambony', 1, NULL),
(19, 'Nouveauté 1re étage', '{\"phone\":\"038 24 809 44\",\"facebook_username\":null,\"facebook_link\":null}', NULL, 'Behoririka', 1, NULL),
(20, 'Kanto Print', '{\"phone\":\"034 40 795 71\",\"facebook_username\":\"KANTO PRINT\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/profile.php?id=100089843383254\"}', NULL, 'Anjanahary', 1, NULL),
(21, 'Groupe M Confection ( Onnian Samuel )', '{\"phone\":\"034 44 103 76\",\"facebook_username\":\"Groupe M Confection\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/profile.php?id=100077317790998\"}', NULL, 'Tsimbazaza', 1, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `supplier_products`
--

CREATE TABLE `supplier_products` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `supplier_id` bigint(20) UNSIGNED NOT NULL,
  `product_id` bigint(20) UNSIGNED NOT NULL,
  `description` text DEFAULT NULL,
  `unit_price` double NOT NULL,
  `notices` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`notices`)),
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `supplier_products`
--

INSERT INTO `supplier_products` (`id`, `supplier_id`, `product_id`, `description`, `unit_price`, `notices`, `deleted_at`) VALUES
(1, 1, 1, NULL, 23000, '[]', NULL),
(2, 2, 2, '<p>Prix le metre</p><p>Minimum 40cm</p>', 25000, '[]', NULL),
(3, 3, 3, '<p>XL</p>', 22000, '[]', NULL),
(4, 4, 4, '<p>Homme</p>', 22000, '[]', NULL),
(5, 4, 4, '<p>Femme</p>', 12000, '[]', NULL),
(6, 3, 5, '<p>L</p>', 13000, '[]', NULL),
(7, 5, 5, '<p>L, M</p>', 10000, '[]', NULL),
(8, 3, 3, '<p>S</p>', 21000, '[]', NULL),
(9, 6, 3, '<p>M</p>', 23000, '[]', NULL),
(10, 6, 3, '<p>L</p>', 24000, '[]', NULL),
(11, 7, 5, '<p>M, L</p>', 10000, '[]', NULL),
(12, 8, 6, '<p>plaque 40 * 40 cm</p>', 830000, '[]', NULL),
(13, 2, 7, NULL, 25000, '[]', NULL),
(14, 9, 8, '<p>30 * 57 cm</p>', 25000, '[]', NULL),
(15, 9, 5, '<p>L</p>', 14000, '[]', NULL),
(16, 10, 9, '<p>kely	+ commande betsaka</p>', 4750, '[]', NULL),
(17, 11, 2, NULL, 0, '[]', NULL),
(18, 6, 8, '<p>Prix le mètre</p>', 80000, '[]', NULL),
(19, 10, 9, '<p>grand + commande betsaka</p>', 5000, '[]', NULL),
(20, 12, 8, '<p>A3</p>', 15000, '[]', NULL),
(21, 13, 5, '<p>5 ans</p>', 6000, '[]', NULL),
(22, 14, 5, '<p>M et L</p>', 10000, '[]', '2025-02-04 17:36:16'),
(23, 15, 5, '<p>6 et 8 ans</p>', 6000, '[]', NULL),
(24, 15, 5, '<p>2 et 4 ans </p>', 5000, '[]', NULL),
(25, 15, 5, '<p>10 ans</p>', 7000, '[]', NULL),
(26, 15, 5, '<p>12 ans</p>', 8000, '[]', NULL),
(27, 15, 5, '<p>S</p>', 9000, '[]', NULL),
(28, 15, 5, '<p>M, L</p>', 10000, '[]', NULL),
(29, 15, 5, '<p>XL</p>', 11000, '[]', NULL),
(30, 16, 10, '<p>XL </p><p>Sans Capuche</p>', 25000, '[]', NULL),
(31, 16, 10, '<p>L sans capuche</p>', 20000, '[]', NULL),
(32, 17, 11, NULL, 400, '[]', NULL),
(33, 18, 8, '<p>30 * 57 cm</p>', 20000, '[]', NULL),
(34, 19, 5, '<p>M, L</p>', 10000, '[]', NULL),
(35, 3, 10, '<p>Sans capuche</p>', 20000, '[]', NULL),
(36, 3, 10, '<p>Avec capuche</p>', 25000, '[]', NULL),
(37, 14, 5, '<p>M et L</p>', 10000, '[]', '2025-02-04 17:36:16'),
(38, 14, 5, '<p>M et L</p>', 10000, '[]', '2025-02-04 17:36:16'),
(39, 14, 5, '<p>M et L</p>', 10000, '[]', NULL),
(40, 14, 5, '<p>XL</p>', 11000, '[]', NULL),
(41, 14, 5, '<p>XXL</p>', 12000, '[]', NULL),
(42, 20, 2, '<p>Prix metre</p>', 25000, '[]', NULL),
(43, 21, 3, '<p>S, M et L</p>', 20000, '[]', NULL),
(44, 21, 10, '<p>Si plus ou egale à 2</p>', 28000, '[]', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `task_cards`
--

CREATE TABLE `task_cards` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `task_column_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `position` int(11) NOT NULL DEFAULT 1,
  `start_date` date DEFAULT NULL,
  `due_datetime` datetime DEFAULT NULL,
  `done` int(11) NOT NULL DEFAULT 0,
  `description` mediumtext NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_cards`
--

INSERT INTO `task_cards` (`id`, `task_column_id`, `name`, `position`, `start_date`, `due_datetime`, `done`, `description`, `deleted_at`) VALUES
(1, 2, 'T shirt Peaugeot 306', 1, NULL, '2025-06-12 12:00:00', 1, '', NULL),
(2, 4, 'autocollant dete des mere', 1, NULL, '2025-05-21 17:00:00', 0, '', NULL),
(3, 1, 'montage', 1, NULL, NULL, 0, '', NULL),
(4, 7, 'Test', 1, NULL, NULL, 0, '', NULL),
(5, 10, 'eliot', 1, NULL, NULL, 0, '', NULL),
(6, 7, 'test2', 2, NULL, NULL, 0, '', NULL),
(7, 1, 'mont', 2, NULL, NULL, 0, '', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `task_card_attachments`
--

CREATE TABLE `task_card_attachments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `task_card_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `attachment` varchar(255) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `send_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_card_attachments`
--

INSERT INTO `task_card_attachments` (`id`, `task_card_id`, `user_id`, `attachment`, `filename`, `send_at`, `deleted_at`) VALUES
(1, 1, 6, 'tasks/1/2/1/orsrfSnzn1twvHhQmlxywv0c7jRi5qW4zAcoTaal.png', 'Capture d’écran du 2025-06-30 10-09-43.png', '2025-06-30 20:54:08', '2025-09-06 12:09:55');

-- --------------------------------------------------------

--
-- Structure de la table `task_card_comments`
--

CREATE TABLE `task_card_comments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `comment` text NOT NULL,
  `task_card_id` bigint(20) UNSIGNED NOT NULL,
  `send_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_card_comments`
--

INSERT INTO `task_card_comments` (`id`, `user_id`, `comment`, `task_card_id`, `send_at`, `deleted_at`) VALUES
(1, 6, '<p>test coms</p><p><br></p>', 1, '2025-06-20 07:53:27', '2025-06-20 04:53:43'),
(2, 2, '<p>lkj</p>', 1, '2025-06-23 22:21:20', '2025-06-23 19:21:24'),
(3, 2, '<p>ok oooo</p>', 1, '2025-06-23 22:21:35', '2025-06-23 19:21:43'),
(4, 6, '<p>s</p>', 1, '2025-06-24 08:32:01', '2025-06-24 05:32:09');

-- --------------------------------------------------------

--
-- Structure de la table `task_card_members`
--

CREATE TABLE `task_card_members` (
  `task_card_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_card_members`
--

INSERT INTO `task_card_members` (`task_card_id`, `user_id`, `deleted_at`) VALUES
(1, 1, '2025-06-26 09:02:25'),
(2, 2, NULL),
(3, 2, '2025-07-09 14:36:27');

-- --------------------------------------------------------

--
-- Structure de la table `task_card_responsible_members`
--

CREATE TABLE `task_card_responsible_members` (
  `task_card_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `task_column_id` bigint(20) UNSIGNED NOT NULL,
  `point` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_card_responsible_members`
--

INSERT INTO `task_card_responsible_members` (`task_card_id`, `user_id`, `task_column_id`, `point`, `created_at`, `updated_at`, `deleted_at`) VALUES
(1, 2, 2, 6, '2025-07-08 15:22:00', '2025-09-06 11:09:37', NULL),
(1, 3, 2, 4, '2025-07-05 12:25:46', '2025-07-08 15:21:48', '2025-07-08 16:21:48'),
(1, 5, 2, 3, '2025-07-05 12:13:51', '2025-07-22 08:51:44', NULL),
(1, 17, 2, 11, '2025-06-02 07:38:00', '2025-09-06 11:10:35', NULL),
(2, 2, 4, 10, '2025-07-22 12:17:44', '2025-07-22 12:17:44', NULL),
(3, 1, 1, 18, '2025-07-09 15:59:56', '2025-07-15 07:15:27', NULL),
(3, 1, 7, 5, '2025-07-09 16:08:26', '2025-07-21 01:46:18', NULL),
(3, 2, 1, 1, '2025-08-31 12:28:45', '2025-08-30 23:00:00', NULL),
(3, 3, 1, 6, '2025-07-09 10:39:30', '2025-07-15 05:59:34', NULL),
(3, 4, 1, 9, '2025-07-09 10:11:45', '2025-07-09 15:34:07', NULL),
(3, 5, 1, 10, '2025-07-09 11:18:58', '2025-07-09 11:20:29', NULL),
(3, 5, 7, 1, '2025-07-09 16:08:18', '2025-07-09 16:08:18', NULL),
(3, 6, 1, 3, '2025-09-14 17:06:53', '2025-09-13 23:00:00', NULL),
(3, 10, 1, 10, '2025-06-14 13:25:00', '2025-07-30 08:05:44', NULL),
(3, 11, 1, 3, '2025-07-09 11:24:27', '2025-07-09 11:26:17', '2025-07-09 12:26:17'),
(3, 12, 1, 2, '2025-06-09 17:41:00', '2025-07-30 08:06:27', NULL),
(7, 2, 1, 18, '2025-09-03 05:56:58', '2025-09-02 23:00:00', NULL),
(7, 5, 1, 2, '2025-09-15 14:34:53', '2025-09-14 23:00:00', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `task_columns`
--

CREATE TABLE `task_columns` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED NOT NULL,
  `title` varchar(100) NOT NULL,
  `position` int(11) NOT NULL,
  `deleted_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `task_columns`
--

INSERT INTO `task_columns` (`id`, `project_id`, `title`, `position`, `deleted_at`) VALUES
(1, 1, 'Taches', 1, NULL),
(2, 1, 'Achat produit ( t-shirt, sweat, ... )', 3, NULL),
(3, 1, 'Conception ( canvas / photoshop )', 4, NULL),
(4, 1, 'Récupération (DTF, UV DTF, ... )', 5, NULL),
(5, 1, 'Création du produit', 6, NULL),
(6, 1, 'Livraison', 7, NULL),
(7, 1, 'publication', 2, NULL),
(8, 12, 'sdfsdf', 1, NULL),
(9, 14, 'sdfsqd', 1, '2025-07-01 19:33:15'),
(10, 4, 'dsfgsfedg', 1, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `trainer_training`
--

CREATE TABLE `trainer_training` (
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `training_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `trainer_training`
--

INSERT INTO `trainer_training` (`user_id`, `training_id`, `created_at`, `updated_at`, `deleted_at`) VALUES
(2, 5, '2025-09-18 07:54:23', '2025-09-18 07:54:23', NULL),
(2, 6, '2025-09-18 07:54:24', '2025-09-18 07:54:24', NULL),
(19, 8, '2025-09-19 04:35:55', '2025-09-19 04:36:35', NULL);

-- --------------------------------------------------------

--
-- Structure de la table `training`
--

CREATE TABLE `training` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `project_id` bigint(20) UNSIGNED DEFAULT NULL,
  `nom` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `duree_seance` varchar(255) NOT NULL,
  `duree_formation` varchar(255) NOT NULL,
  `rentre` date NOT NULL,
  `prix` bigint(20) NOT NULL,
  `avantages` text DEFAULT NULL,
  `training_type_id` bigint(20) UNSIGNED NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `training`
--

INSERT INTO `training` (`id`, `project_id`, `nom`, `description`, `duree_seance`, `duree_formation`, `rentre`, `prix`, `avantages`, `training_type_id`, `deleted_at`, `created_at`, `updated_at`) VALUES
(1, NULL, 'Atelier Vacance Enfant', '<h4>ok desc</h4>', '09h à 12h', '5 jr ( matin )', '2025-07-21', 50000, NULL, 1, '2025-07-21 08:41:31', '2025-07-21 08:18:29', '2025-07-21 08:41:31'),
(2, NULL, 'juillet atelier', '<p>formation vac</p>', '2h', '20h', '2025-07-23', 50000, NULL, 3, '2025-08-07 10:55:05', '2025-07-22 09:48:41', '2025-08-07 10:55:05'),
(3, NULL, 'Spécial vac enfant et jeune - Dev web', '<p>Dev special vac</p><p><span style=\"color: rgb(52, 58, 64);\">Dev special vac</span></p><p><span style=\"color: rgb(52, 58, 64);\">Dev special vac</span></p><p><span style=\"color: rgb(52, 58, 64);\">Dev special vac</span></p><p><span style=\"color: rgb(52, 58, 64);\"><span class=\"ql-cursor\">﻿</span>Dev special vac</span></p>', '3h', '20h', '2025-07-23', 60000, NULL, 3, NULL, '2025-07-22 09:49:16', '2025-07-23 12:37:21'),
(4, NULL, 'aaaaaaaaaa', '<p>aaaaaaaaaaaaaaa</p>', '8 seance + text lava fa tokony ho ampy', '2mois ve  + text lava fa tokony ho ampy', '2025-08-01', 150000, NULL, 1, NULL, '2025-08-08 05:08:34', '2025-08-08 05:09:30'),
(5, 16, 'Développement web - Spéciale Vacance - Enfant', '<p>aaaaaaaaaazeazea</p><p>smdlkqsmldklqm</p><p>dalkdmlakzlpd</p>', '8 seance + text lava fa tokony ho ampy', '20h', '2025-09-25', 100000, '<p>aaaaaaaaaazeazea</p><p>smdlkqsmldklqm</p><p>dalkdmlakzlpd</p>', 1, NULL, '2025-09-04 11:08:19', '2025-09-04 11:08:19'),
(6, 16, 'Atelier Vacance Enfant', '<p>aaaaaaaaaa</p><p>a</p><p>aaaaa</p><p>aaa</p>', '3h', '5 jr ( matin )', '2025-09-25', 50000, '<p>cccccccccccc</p><p>bbb</p>', 1, NULL, '2025-09-04 11:09:05', '2025-09-04 11:09:05'),
(7, 24, 'Demonstration', '<p>On verrra tout au long du periple et on verra un petit voir plus et voir moins <span style=\"color: rgb(52, 58, 64);\">On verrra tout au long du periple et on verra un petit voir plus et voir moins </span></p>', '8h par jour', '60h max', '2025-09-22', 130000, NULL, 1, NULL, '2025-09-19 03:54:04', '2025-09-19 03:54:18'),
(8, 25, 'Demonstration', '<p>demos</p>', '8h par jour', '60h', '2025-09-22', 1390000, NULL, 1, NULL, '2025-09-19 04:33:05', '2025-09-19 04:33:05');

-- --------------------------------------------------------

--
-- Structure de la table `training_types`
--

CREATE TABLE `training_types` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `nom_type` varchar(255) NOT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `training_types`
--

INSERT INTO `training_types` (`id`, `nom_type`, `deleted_at`, `created_at`, `updated_at`) VALUES
(1, 'En salle', NULL, '2025-07-21 08:05:19', '2025-07-21 08:15:10'),
(2, 'en ligne', NULL, '2025-07-21 08:05:19', '2025-07-21 08:05:19'),
(3, 'à domicile', NULL, '2025-07-21 08:05:19', '2025-07-21 08:05:19'),
(4, 'test aytre type', '2025-07-21 08:15:41', '2025-07-21 08:15:31', '2025-07-21 08:15:41'),
(5, 'test1', '2025-09-19 03:52:29', '2025-09-19 03:52:17', '2025-09-19 03:52:29');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) NOT NULL,
  `mail` varchar(35) NOT NULL,
  `contact` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`contact`)),
  `password` varchar(255) DEFAULT NULL,
  `fcm_token` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `first_name`, `last_name`, `mail`, `contact`, `password`, `fcm_token`) VALUES
(1, 'Rna', 'Dev', 'rnadev@yopmail.com', '{\"phone\":\"0346111263\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(2, 'Rindra Ny Aina', 'RAMIANDRISOA', 'rindranyainaramiandrisoa@gmail.com', '{\"phone\":\"+261346111263\",\"facebook_username\":\"Rindra Rna\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/rna.ramiadana\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(3, 'Ndrianiaina', 'RAMIANDRISOA', 'dada@yopmail.com', '{\"phone\":\"034 49 222 67\",\"facebook_username\":\"Ndrianiaina Ramiandrisoa\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/ndrianiaina.ramiandrisoa\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(4, 'Rado Faniry', 'RAKOTOBE', 'rado@yopmail.com', '{\"phone\":\"034 19 356 31 \\/ 032 56 807 21\",\"facebook_username\":\"Rado Faniry\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/rado.rakotobe\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(5, 'Ary Ny Aina', 'RAMIANDRISOA', 'ary@yopmail.com', '{\"phone\":\"034 12 229 78\",\"facebook_username\":\"Ary Ny Aina\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/arynyaina.ramiandrisoa\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(6, 'Hasina Ny Aina', 'RAMIANDRISOA', 'hasina@yopmail.com', '{\"phone\":\"038 27 024 43\",\"facebook_username\":\"Bolida Hasina\",\"facebook_link\":\"https:\\/\\/www.facebook.com\\/hsn.nyaina\"}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(7, 'test-admin', 'user', 'test-admin@yopmail.com', '{\"phone\":\"0321234567\",\"facebook_username\":null,\"facebook_link\":null}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(8, 'test-admin', 'V2', 'test-admin-v2@yopmail.com', '{\"phone\":\"0341234567\",\"facebook_username\":null,\"facebook_link\":null}', '$2y$10$mHSdWgROSb8yNU.lD.AJX.Qj8qdE/894h8pW/HIN89FxqFIcey0uG', NULL),
(9, 'tata', 'jean', 'tata@yopmail.com', '{\"phone\":\"0347896541\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(10, 'stagiare-2', 'Jean', 'stagiaire-2@yopmail.com', '{\"phone\":\"0321654987\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(11, 'stagiaire-3', 'test', 'stagiaire-3@yopmail.com', '{\"phone\":\"0349876541\",\"facebook_username\":\"qsd\",\"facebook_link\":null}', NULL, NULL),
(12, 'stagiaire-4', 'test', 'stagiaire-4@yopmail.com', '{\"phone\":\"0321456784\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(13, 'za', 'ihany', 'zaihany@yopmail.com', '{\"phone\":\"0326545123\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(14, 'Second', 'test', 'second-test@yopmail.com', '{\"phone\":\"0321457841\",\"facebook_username\":\"Second test\",\"facebook_link\":null}', NULL, NULL),
(15, 'Rina2', 'Helisoa2', 'rina2@yopmail.com', '{\"phone\":\"0321245672\",\"facebook_username\":\"Rina2 Helisoa\",\"facebook_link\":null}', NULL, NULL),
(16, 'Rindra', 'Rna', 'rindraRna@yopmail.com', '{\"phone\":\"0326986411\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(17, 'Eliot', 'HERILANTO', 'eliot@yopmail.com', '{\"phone\":\"0387248873\",\"facebook_username\":\"HERILANTO Eliot\",\"facebook_link\":null}', NULL, NULL),
(18, 'User', 'Hafa', 'userHafa@yopmail.com', '{\"phone\":\"032145678\",\"facebook_link\":null,\"facebook_username\":null}', NULL, NULL),
(19, 'kevin', 'ANDRIANTSOA', 'test32@yopmail.com', '{\"phone\":\"+261 34 20 427 75\",\"facebook_username\":null,\"facebook_link\":null}', NULL, NULL),
(20, 'olona', 'hafa', 'olonaHafa@yopmail.com', '{\"phone\":\"0326984588\",\"facebook_link\":null,\"facebook_username\":null}', NULL, NULL),
(21, 'faharoa', 'olona', 'faharoa@yopmail.com', '{\"phone\":\"0326874577\",\"facebook_link\":null,\"facebook_username\":null}', NULL, NULL),
(22, 'autre', 'user', 'autre-user@yopmail.com', '{\"phone\":\"032659874\",\"facebook_link\":null,\"facebook_username\":null}', NULL, NULL);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `view_active_projects_with_users`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `view_active_projects_with_users` (
`id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`name` varchar(30)
,`client_id` bigint(20) unsigned
,`description` text
,`project_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_cash_movements`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_cash_movements` (
`id` int(10) unsigned
,`member_id` bigint(20) unsigned
,`cash_register_id` int(10) unsigned
,`cash_movement_type_id` int(10) unsigned
,`product` text
,`supplier_id` bigint(20) unsigned
,`quantity` double
,`unit_price` double
,`total_inflow` double
,`total_outflow` double
,`project_id` bigint(20) unsigned
,`deleted_at` datetime
,`movement_date` date
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_password_resets`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_password_resets` (
`id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`token` varchar(255)
,`expires` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_projects`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_projects` (
`id` bigint(20) unsigned
,`client_id` bigint(20) unsigned
,`name` varchar(100)
,`description` text
,`project_type_id` bigint(20) unsigned
,`deleted_at` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_projects_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_projects_lib` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`description` text
,`client_id` bigint(20) unsigned
,`project_type` varchar(30)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_projects_lib_all`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_projects_lib_all` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`description` text
,`client_id` bigint(20) unsigned
,`project_type` varchar(30)
,`project_type_id` bigint(20) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_project_user_profils`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_project_user_profils` (
`user_id` bigint(20) unsigned
,`project_id` bigint(20) unsigned
,`profil_id` int(10) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_project_user_roles`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_project_user_roles` (
`project_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`role_id` bigint(20) unsigned
,`deleted_at` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_task_cards`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_task_cards` (
`id` bigint(20) unsigned
,`task_column_id` bigint(20) unsigned
,`name` varchar(100)
,`position` int(11)
,`start_date` date
,`due_datetime` datetime
,`description` mediumtext
,`done` int(11)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_task_card_attachments`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_task_card_attachments` (
`id` bigint(20) unsigned
,`task_card_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`deleted_at` datetime
,`attachment` varchar(255)
,`filename` varchar(255)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_task_card_comments`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_task_card_comments` (
`id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`comment` text
,`task_card_id` bigint(20) unsigned
,`deleted_at` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_task_card_members`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_task_card_members` (
`task_card_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_active_task_columns`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_active_task_columns` (
`id` bigint(20) unsigned
,`project_id` bigint(20) unsigned
,`title` varchar(100)
,`position` int(11)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_all_cash_movements_year`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_all_cash_movements_year` (
`project_id` bigint(20) unsigned
,`y` int(5)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_all_months_index`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_all_months_index` (
`m` int(2)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_cash_movements_dashboard`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_cash_movements_dashboard` (
`project_id` bigint(20) unsigned
,`year_movement` int(11)
,`month_movement` int(11)
,`total_inflow` double
,`total_outflow` double
,`total_profit` double
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_cash_movements_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_cash_movements_lib` (
`id` int(10) unsigned
,`member_id` bigint(20) unsigned
,`member_first_name` varchar(100)
,`member_last_name` varchar(100)
,`cash_movement_type_id` int(10) unsigned
,`cash_movement_type_name` varchar(100)
,`cash_movement_type_movement` int(11)
,`cash_register_id` int(10) unsigned
,`cash_register_name` varchar(100)
,`supplier_id` bigint(20) unsigned
,`supplier_name` varchar(100)
,`product` text
,`quantity` double
,`unit_price` double
,`total_inflow` double
,`total_outflow` double
,`movement_date` date
,`project_id` bigint(20) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_cash_registers_flow`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_cash_registers_flow` (
`id` int(10) unsigned
,`total_inflow` double
,`total_outflow` double
,`total_profit` double
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_cash_registers_flow_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_cash_registers_flow_lib` (
`id` int(10) unsigned
,`name` varchar(100)
,`project_id` bigint(20) unsigned
,`total_inflow` double
,`total_outflow` double
,`total_profit` double
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_init_cash_movement_dashboard`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_init_cash_movement_dashboard` (
`project_id` bigint(20) unsigned
,`y` int(5)
,`m` int(2)
,`total_inflow` int(1)
,`total_outflow` int(1)
,`total_profit` int(1)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_nb_members_in_project`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_nb_members_in_project` (
`project_id` bigint(20) unsigned
,`nb` decimal(42,0)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_nb_orders_in_project`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_nb_orders_in_project` (
`project_id` bigint(20) unsigned
,`nb` decimal(42,0)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_nb_task_column_in_project`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_nb_task_column_in_project` (
`id` bigint(20) unsigned
,`nb_column` bigint(21)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_notifications_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_notifications_lib` (
`id` bigint(20) unsigned
,`created_at` datetime
,`title` varchar(255)
,`body` varchar(255)
,`is_read` tinyint(4)
,`user_id` bigint(20) unsigned
,`first_name` varchar(100)
,`last_name` varchar(100)
,`mail` varchar(35)
,`contact` longtext
,`project_id` bigint(20) unsigned
,`project_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_offers_full_info`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_offers_full_info` (
`id` bigint(20) unsigned
,`title` varchar(100)
,`details` mediumtext
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_orders_full_info`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_orders_full_info` (
`id` bigint(20) unsigned
,`member_id` bigint(20) unsigned
,`client_name` varchar(100)
,`contact` varchar(20)
,`delivery_date` date
,`location` varchar(150)
,`is_paid` tinyint(1)
,`project_id` bigint(20) unsigned
,`notice` varchar(100)
,`products` longtext
,`created_at` datetime
,`total_price` double(15,2) unsigned
,`state` int(11)
,`client_facebook_link` varchar(50)
,`member_first_name` varchar(100)
,`member_last_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_projects_flow`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_projects_flow` (
`id` bigint(20) unsigned
,`total_inflow` double
,`total_outflow` double
,`total_profit` double
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_projects_with_user_profils`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_projects_with_user_profils` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`description` text
,`client_id` bigint(20) unsigned
,`profil_id` int(10) unsigned
,`user_id` bigint(20) unsigned
,`project_type` varchar(30)
,`profil` varchar(35)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_project_init_count`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_project_init_count` (
`project_id` bigint(20) unsigned
,`nb` int(1)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_project_user_not_in_card`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_project_user_not_in_card` (
`task_card_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_project_user_not_in_card_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_project_user_not_in_card_lib` (
`task_card_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`first_name` varchar(100)
,`last_name` varchar(100)
,`mail` varchar(35)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_suppliers_active`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_suppliers_active` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`contact` longtext
,`opening_time` text
,`location` text
,`project_id` bigint(20) unsigned
,`deleted_at` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_suppliers_with_json_products`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_suppliers_with_json_products` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`contact` longtext
,`opening_time` text
,`location` text
,`project_id` bigint(20) unsigned
,`deleted_at` datetime
,`products` mediumtext
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_suppliers_with_products`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_suppliers_with_products` (
`product_id` bigint(20) unsigned
,`id` bigint(20) unsigned
,`name` varchar(100)
,`contact` longtext
,`opening_time` text
,`location` text
,`project_id` bigint(20) unsigned
,`deleted_at` datetime
,`products` mediumtext
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_supplier_products_active`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_supplier_products_active` (
`id` bigint(20) unsigned
,`supplier_id` bigint(20) unsigned
,`product_id` bigint(20) unsigned
,`description` text
,`unit_price` double
,`notices` longtext
,`deleted_at` datetime
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_cards_global_info`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_cards_global_info` (
`id` bigint(20) unsigned
,`name` varchar(100)
,`task_column_id` bigint(20) unsigned
,`description` mediumtext
,`position` int(11)
,`due_datetime` datetime
,`done` int(11)
,`nb_comment` bigint(21)
,`nb_attachment` bigint(21)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_cards_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_cards_lib` (
`id` bigint(20) unsigned
,`task_column_id` bigint(20) unsigned
,`name` varchar(100)
,`position` int(11)
,`start_date` date
,`due_datetime` datetime
,`done` int(11)
,`description` mediumtext
,`deleted_at` datetime
,`column_title` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_card_attachments_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_card_attachments_lib` (
`id` bigint(20) unsigned
,`task_card_id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`deleted_at` datetime
,`attachment` varchar(255)
,`filename` varchar(255)
,`send_at` datetime
,`user_first_name` varchar(100)
,`user_last_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_card_comments_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_card_comments_lib` (
`id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`comment` text
,`task_card_id` bigint(20) unsigned
,`deleted_at` datetime
,`send_at` datetime
,`user_first_name` varchar(100)
,`user_last_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_card_comment_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_card_comment_lib` (
`id` bigint(20) unsigned
,`user_id` bigint(20) unsigned
,`comment` text
,`task_card_id` bigint(20) unsigned
,`user_first_name` varchar(100)
,`user_last_name` varchar(100)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_card_full_info`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_card_full_info` (
`id` bigint(20) unsigned
,`task_column_id` bigint(20) unsigned
,`column_title` varchar(100)
,`name` varchar(100)
,`start_date` date
,`due_datetime` datetime
,`description` mediumtext
,`comments` longtext
,`attachments` longtext
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_card_members_lib`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_card_members_lib` (
`user_id` bigint(20) unsigned
,`task_card_id` bigint(20) unsigned
,`first_name` varchar(100)
,`last_name` varchar(100)
,`mail` varchar(35)
,`fcm_token` varchar(255)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_columns_global_info`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_columns_global_info` (
`id` bigint(20) unsigned
,`project_id` bigint(20) unsigned
,`title` varchar(100)
,`position` int(11)
,`cards` mediumtext
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_task_column_with_nb_cards`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_task_column_with_nb_cards` (
`id` bigint(20) unsigned
,`project_id` bigint(20) unsigned
,`title` varchar(100)
,`position` int(11)
,`nb_card` bigint(21)
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_users_with_profil_in_project`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_users_with_profil_in_project` (
`id` bigint(20) unsigned
,`first_name` varchar(100)
,`last_name` varchar(100)
,`mail` varchar(35)
,`contact` longtext
,`password` varchar(255)
,`profil_id` int(10) unsigned
,`profil` varchar(35)
,`project_id` bigint(20) unsigned
);

-- --------------------------------------------------------

--
-- Doublure de structure pour la vue `v_users_with_roles`
-- (Voir ci-dessous la vue réelle)
--
CREATE TABLE `v_users_with_roles` (
`id` bigint(20) unsigned
,`first_name` varchar(100)
,`last_name` varchar(100)
,`mail` varchar(35)
,`contact` longtext
,`password` varchar(255)
,`project_id` bigint(20) unsigned
,`profil_id` int(10) unsigned
,`profil` varchar(35)
,`roles` mediumtext
);

-- --------------------------------------------------------

--
-- Structure de la vue `view_active_projects_with_users`
--
DROP TABLE IF EXISTS `view_active_projects_with_users`;

CREATE  VIEW `view_active_projects_with_users`  AS SELECT `p`.`id` AS `id`, `pur`.`user_id` AS `user_id`, `pt`.`name` AS `name`, `p`.`client_id` AS `client_id`, `p`.`description` AS `description`, `p`.`name` AS `project_name` FROM ((`v_active_projects` `p` join `v_active_project_user_roles` `pur` on(`pur`.`project_id` = `p`.`id`)) join `project_types` `pt` on(`p`.`project_type_id` = `pt`.`id`)) GROUP BY `p`.`id`, `p`.`name`, `p`.`description`, `p`.`client_id`, `pur`.`user_id`, `pt`.`name` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_cash_movements`
--
DROP TABLE IF EXISTS `v_active_cash_movements`;

CREATE  VIEW `v_active_cash_movements`  AS SELECT `cash_movements`.`id` AS `id`, `cash_movements`.`member_id` AS `member_id`, `cash_movements`.`cash_register_id` AS `cash_register_id`, `cash_movements`.`cash_movement_type_id` AS `cash_movement_type_id`, `cash_movements`.`product` AS `product`, `cash_movements`.`supplier_id` AS `supplier_id`, `cash_movements`.`quantity` AS `quantity`, `cash_movements`.`unit_price` AS `unit_price`, `cash_movements`.`total_inflow` AS `total_inflow`, `cash_movements`.`total_outflow` AS `total_outflow`, `cash_movements`.`project_id` AS `project_id`, `cash_movements`.`deleted_at` AS `deleted_at`, `cash_movements`.`movement_date` AS `movement_date` FROM `cash_movements` WHERE `cash_movements`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_password_resets`
--
DROP TABLE IF EXISTS `v_active_password_resets`;

CREATE  VIEW `v_active_password_resets`  AS SELECT `password_resets`.`id` AS `id`, `password_resets`.`user_id` AS `user_id`, `password_resets`.`token` AS `token`, `password_resets`.`expires` AS `expires` FROM `password_resets` WHERE `password_resets`.`expires` > curdate() OR `password_resets`.`expires` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_projects`
--
DROP TABLE IF EXISTS `v_active_projects`;

CREATE  VIEW `v_active_projects`  AS SELECT `projects`.`id` AS `id`, `projects`.`client_id` AS `client_id`, `projects`.`name` AS `name`, `projects`.`description` AS `description`, `projects`.`project_type_id` AS `project_type_id`, `projects`.`deleted_at` AS `deleted_at` FROM `projects` WHERE `projects`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_projects_lib`
--
DROP TABLE IF EXISTS `v_active_projects_lib`;

CREATE  VIEW `v_active_projects_lib`  AS SELECT `v`.`id` AS `id`, `v`.`name` AS `name`, `v`.`description` AS `description`, `v`.`client_id` AS `client_id`, `pt`.`name` AS `project_type` FROM (`v_active_projects` `v` join `project_types` `pt` on(`v`.`project_type_id` = `pt`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_projects_lib_all`
--
DROP TABLE IF EXISTS `v_active_projects_lib_all`;

CREATE  VIEW `v_active_projects_lib_all`  AS SELECT `v`.`id` AS `id`, `v`.`name` AS `name`, `v`.`description` AS `description`, `v`.`client_id` AS `client_id`, `pt`.`name` AS `project_type`, `v`.`project_type_id` AS `project_type_id` FROM (`v_active_projects` `v` join `project_types` `pt` on(`v`.`project_type_id` = `pt`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_project_user_profils`
--
DROP TABLE IF EXISTS `v_active_project_user_profils`;

CREATE  VIEW `v_active_project_user_profils`  AS SELECT `project_user_profils`.`user_id` AS `user_id`, `project_user_profils`.`project_id` AS `project_id`, `project_user_profils`.`profil_id` AS `profil_id` FROM `project_user_profils` WHERE `project_user_profils`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_project_user_roles`
--
DROP TABLE IF EXISTS `v_active_project_user_roles`;

CREATE  VIEW `v_active_project_user_roles`  AS SELECT `pur`.`project_id` AS `project_id`, `pur`.`user_id` AS `user_id`, `pur`.`role_id` AS `role_id`, `pur`.`deleted_at` AS `deleted_at` FROM `project_user_roles` AS `pur` WHERE `pur`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_task_cards`
--
DROP TABLE IF EXISTS `v_active_task_cards`;

CREATE  VIEW `v_active_task_cards`  AS SELECT `task_cards`.`id` AS `id`, `task_cards`.`task_column_id` AS `task_column_id`, `task_cards`.`name` AS `name`, `task_cards`.`position` AS `position`, `task_cards`.`start_date` AS `start_date`, `task_cards`.`due_datetime` AS `due_datetime`, `task_cards`.`description` AS `description`, `task_cards`.`done` AS `done` FROM `task_cards` WHERE `task_cards`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_task_card_attachments`
--
DROP TABLE IF EXISTS `v_active_task_card_attachments`;

CREATE  VIEW `v_active_task_card_attachments`  AS SELECT `task_card_attachments`.`id` AS `id`, `task_card_attachments`.`task_card_id` AS `task_card_id`, `task_card_attachments`.`user_id` AS `user_id`, `task_card_attachments`.`deleted_at` AS `deleted_at`, `task_card_attachments`.`attachment` AS `attachment`, `task_card_attachments`.`filename` AS `filename` FROM `task_card_attachments` WHERE `task_card_attachments`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_task_card_comments`
--
DROP TABLE IF EXISTS `v_active_task_card_comments`;

CREATE  VIEW `v_active_task_card_comments`  AS SELECT `task_card_comments`.`id` AS `id`, `task_card_comments`.`user_id` AS `user_id`, `task_card_comments`.`comment` AS `comment`, `task_card_comments`.`task_card_id` AS `task_card_id`, `task_card_comments`.`deleted_at` AS `deleted_at` FROM `task_card_comments` WHERE `task_card_comments`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_task_card_members`
--
DROP TABLE IF EXISTS `v_active_task_card_members`;

CREATE  VIEW `v_active_task_card_members`  AS SELECT `task_card_members`.`task_card_id` AS `task_card_id`, `task_card_members`.`user_id` AS `user_id` FROM `task_card_members` WHERE `task_card_members`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_active_task_columns`
--
DROP TABLE IF EXISTS `v_active_task_columns`;

CREATE  VIEW `v_active_task_columns`  AS SELECT `task_columns`.`id` AS `id`, `task_columns`.`project_id` AS `project_id`, `task_columns`.`title` AS `title`, `task_columns`.`position` AS `position` FROM `task_columns` WHERE `task_columns`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_all_cash_movements_year`
--
DROP TABLE IF EXISTS `v_all_cash_movements_year`;

CREATE  VIEW `v_all_cash_movements_year`  AS SELECT `cash_movements`.`project_id` AS `project_id`, year(`cash_movements`.`movement_date`) AS `y` FROM `cash_movements` GROUP BY `cash_movements`.`project_id`, year(`cash_movements`.`movement_date`) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_all_months_index`
--
DROP TABLE IF EXISTS `v_all_months_index`;

CREATE  VIEW `v_all_months_index`  AS SELECT 1 AS `m`union all select 2 AS `2` union all select 3 AS `3` union all select 4 AS `4` union all select 5 AS `5` union all select 6 AS `6` union all select 7 AS `7` union all select 8 AS `8` union all select 9 AS `9` union all select 10 AS `10` union all select 11 AS `11` union all select 12 AS `12`  ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_cash_movements_dashboard`
--
DROP TABLE IF EXISTS `v_cash_movements_dashboard`;

CREATE  VIEW `v_cash_movements_dashboard`  AS SELECT `t`.`project_id` AS `project_id`, `t`.`year_movement` AS `year_movement`, `t`.`month_movement` AS `month_movement`, sum(`t`.`total_inflow`) AS `total_inflow`, sum(`t`.`total_outflow`) AS `total_outflow`, sum(`t`.`total_profit`) AS `total_profit` FROM (select `v_active_cash_movements`.`project_id` AS `project_id`,year(`v_active_cash_movements`.`movement_date`) AS `year_movement`,month(`v_active_cash_movements`.`movement_date`) AS `month_movement`,sum(`v_active_cash_movements`.`total_inflow`) AS `total_inflow`,sum(`v_active_cash_movements`.`total_outflow`) AS `total_outflow`,sum(`v_active_cash_movements`.`total_inflow`) - sum(`v_active_cash_movements`.`total_outflow`) AS `total_profit` from `v_active_cash_movements` group by `v_active_cash_movements`.`project_id`,year(`v_active_cash_movements`.`movement_date`),month(`v_active_cash_movements`.`movement_date`) union all select `v_init_cash_movement_dashboard`.`project_id` AS `project_id`,`v_init_cash_movement_dashboard`.`y` AS `y`,`v_init_cash_movement_dashboard`.`m` AS `m`,`v_init_cash_movement_dashboard`.`total_inflow` AS `total_inflow`,`v_init_cash_movement_dashboard`.`total_outflow` AS `total_outflow`,`v_init_cash_movement_dashboard`.`total_profit` AS `total_profit` from `v_init_cash_movement_dashboard`) AS `t` GROUP BY `t`.`project_id`, `t`.`year_movement`, `t`.`month_movement` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_cash_movements_lib`
--
DROP TABLE IF EXISTS `v_cash_movements_lib`;

CREATE  VIEW `v_cash_movements_lib`  AS SELECT `v`.`id` AS `id`, `m`.`id` AS `member_id`, `m`.`first_name` AS `member_first_name`, `m`.`last_name` AS `member_last_name`, `cmt`.`id` AS `cash_movement_type_id`, `cmt`.`name` AS `cash_movement_type_name`, `cmt`.`movement` AS `cash_movement_type_movement`, `cr`.`id` AS `cash_register_id`, `cr`.`name` AS `cash_register_name`, `s`.`id` AS `supplier_id`, `s`.`name` AS `supplier_name`, `v`.`product` AS `product`, `v`.`quantity` AS `quantity`, `v`.`unit_price` AS `unit_price`, `v`.`total_inflow` AS `total_inflow`, `v`.`total_outflow` AS `total_outflow`, `v`.`movement_date` AS `movement_date`, `v`.`project_id` AS `project_id` FROM ((((`v_active_cash_movements` `v` join `users` `m` on(`v`.`member_id` = `m`.`id`)) join `cash_registers` `cr` on(`v`.`cash_register_id` = `cr`.`id`)) join `cash_movement_types` `cmt` on(`v`.`cash_movement_type_id` = `cmt`.`id`)) left join `suppliers` `s` on(`v`.`supplier_id` = `s`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_cash_registers_flow`
--
DROP TABLE IF EXISTS `v_cash_registers_flow`;

CREATE  VIEW `v_cash_registers_flow`  AS SELECT `temp`.`id` AS `id`, sum(`temp`.`total_inflow`) AS `total_inflow`, sum(`temp`.`total_outflow`) AS `total_outflow`, sum(`temp`.`total_inflow`) - sum(`temp`.`total_outflow`) AS `total_profit` FROM (select `cash_registers`.`id` AS `id`,0 AS `total_inflow`,0 AS `total_outflow`,0 AS `total_profit` from `cash_registers` union all select `v_active_cash_movements`.`cash_register_id` AS `id`,`v_active_cash_movements`.`total_inflow` AS `total_inflow`,`v_active_cash_movements`.`total_outflow` AS `total_outflow`,`v_active_cash_movements`.`total_inflow` - `v_active_cash_movements`.`total_outflow` AS `profit` from `v_active_cash_movements`) AS `temp` GROUP BY `temp`.`id` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_cash_registers_flow_lib`
--
DROP TABLE IF EXISTS `v_cash_registers_flow_lib`;

CREATE  VIEW `v_cash_registers_flow_lib`  AS SELECT `c`.`id` AS `id`, `c`.`name` AS `name`, `c`.`project_id` AS `project_id`, `v`.`total_inflow` AS `total_inflow`, `v`.`total_outflow` AS `total_outflow`, `v`.`total_profit` AS `total_profit` FROM (`v_cash_registers_flow` `v` join `cash_registers` `c` on(`v`.`id` = `c`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_init_cash_movement_dashboard`
--
DROP TABLE IF EXISTS `v_init_cash_movement_dashboard`;

CREATE  VIEW `v_init_cash_movement_dashboard`  AS SELECT `y`.`project_id` AS `project_id`, `y`.`y` AS `y`, `m`.`m` AS `m`, 0 AS `total_inflow`, 0 AS `total_outflow`, 0 AS `total_profit` FROM (`v_all_cash_movements_year` `y` join `v_all_months_index` `m`) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_nb_members_in_project`
--
DROP TABLE IF EXISTS `v_nb_members_in_project`;

CREATE  VIEW `v_nb_members_in_project`  AS SELECT `t`.`project_id` AS `project_id`, sum(`t`.`nb`) AS `nb` FROM (select `v_active_project_user_profils`.`project_id` AS `project_id`,count(0) AS `nb` from `v_active_project_user_profils` group by `v_active_project_user_profils`.`project_id` union all select `v_project_init_count`.`project_id` AS `project_id`,`v_project_init_count`.`nb` AS `nb` from `v_project_init_count`) AS `t` GROUP BY `t`.`project_id` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_nb_orders_in_project`
--
DROP TABLE IF EXISTS `v_nb_orders_in_project`;

CREATE  VIEW `v_nb_orders_in_project`  AS SELECT `t`.`project_id` AS `project_id`, sum(`t`.`nb`) AS `nb` FROM (select `orders`.`project_id` AS `project_id`,count(0) AS `nb` from `orders` group by `orders`.`project_id` union all select `v_project_init_count`.`project_id` AS `project_id`,`v_project_init_count`.`nb` AS `nb` from `v_project_init_count`) AS `t` GROUP BY `t`.`project_id` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_nb_task_column_in_project`
--
DROP TABLE IF EXISTS `v_nb_task_column_in_project`;

CREATE  VIEW `v_nb_task_column_in_project`  AS SELECT `p`.`id` AS `id`, count(`col`.`id`) AS `nb_column` FROM (`projects` `p` left join `v_active_task_columns` `col` on(`p`.`id` = `col`.`project_id`)) GROUP BY `p`.`id` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_notifications_lib`
--
DROP TABLE IF EXISTS `v_notifications_lib`;

CREATE  VIEW `v_notifications_lib`  AS SELECT `n`.`id` AS `id`, `n`.`created_at` AS `created_at`, `n`.`title` AS `title`, `n`.`body` AS `body`, `n`.`is_read` AS `is_read`, `u`.`id` AS `user_id`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`mail` AS `mail`, `u`.`contact` AS `contact`, `p`.`id` AS `project_id`, `p`.`name` AS `project_name` FROM ((`notifications` `n` join `users` `u` on(`n`.`user_id` = `u`.`id`)) join `projects` `p` on(`n`.`project_id` = `p`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_offers_full_info`
--
DROP TABLE IF EXISTS `v_offers_full_info`;

CREATE  VIEW `v_offers_full_info`  AS SELECT `o`.`id` AS `id`, `o`.`title` AS `title`, CASE WHEN count(`d`.`id`) = 0 THEN json_array() ELSE json_arrayagg(json_object('id',`d`.`id`,'label',`d`.`label`)) END AS `details` FROM (`offers` `o` join `offer_details` `d` on(`o`.`id` = `d`.`offer_id`)) GROUP BY `o`.`id`, `o`.`title` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_orders_full_info`
--
DROP TABLE IF EXISTS `v_orders_full_info`;

CREATE  VIEW `v_orders_full_info`  AS SELECT `o`.`id` AS `id`, `o`.`member_id` AS `member_id`, `o`.`client_name` AS `client_name`, `o`.`contact` AS `contact`, `o`.`delivery_date` AS `delivery_date`, `o`.`location` AS `location`, `o`.`is_paid` AS `is_paid`, `o`.`project_id` AS `project_id`, `o`.`notice` AS `notice`, `o`.`products` AS `products`, `o`.`created_at` AS `created_at`, `o`.`total_price` AS `total_price`, `o`.`state` AS `state`, `o`.`client_facebook_link` AS `client_facebook_link`, `u`.`first_name` AS `member_first_name`, `u`.`last_name` AS `member_last_name` FROM (`orders` `o` join `users` `u` on(`o`.`member_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_projects_flow`
--
DROP TABLE IF EXISTS `v_projects_flow`;

CREATE  VIEW `v_projects_flow`  AS SELECT `temp`.`id` AS `id`, sum(`temp`.`total_inflow`) AS `total_inflow`, sum(`temp`.`total_outflow`) AS `total_outflow`, sum(`temp`.`total_profit`) AS `total_profit` FROM (select `projects`.`id` AS `id`,0 AS `total_inflow`,0 AS `total_outflow`,0 AS `total_profit` from `projects` union all select `cash_movements`.`project_id` AS `id`,`cash_movements`.`total_inflow` AS `total_inflow`,`cash_movements`.`total_outflow` AS `total_outflow`,`cash_movements`.`total_inflow` - `cash_movements`.`total_outflow` AS `total_profit` from `cash_movements`) AS `temp` GROUP BY `temp`.`id` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_projects_with_user_profils`
--
DROP TABLE IF EXISTS `v_projects_with_user_profils`;

CREATE  VIEW `v_projects_with_user_profils`  AS SELECT `p`.`id` AS `id`, `p`.`name` AS `name`, `p`.`description` AS `description`, `p`.`client_id` AS `client_id`, `pup`.`profil_id` AS `profil_id`, `pur`.`user_id` AS `user_id`, `pt`.`name` AS `project_type`, `pr`.`name` AS `profil` FROM ((((`v_active_projects` `p` join `v_active_project_user_roles` `pur` on(`pur`.`project_id` = `p`.`id`)) join `v_active_project_user_profils` `pup` on(`pup`.`project_id` = `p`.`id` and `pur`.`user_id` = `pup`.`user_id`)) join `project_types` `pt` on(`p`.`project_type_id` = `pt`.`id`)) join `profils` `pr` on(`pup`.`profil_id` = `pr`.`id`)) GROUP BY `p`.`id`, `p`.`name`, `p`.`description`, `p`.`client_id`, `pup`.`profil_id`, `pur`.`user_id`, `pt`.`name`, `pr`.`name` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_project_init_count`
--
DROP TABLE IF EXISTS `v_project_init_count`;

CREATE  VIEW `v_project_init_count`  AS SELECT `projects`.`id` AS `project_id`, 0 AS `nb` FROM `projects` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_project_user_not_in_card`
--
DROP TABLE IF EXISTS `v_project_user_not_in_card`;

CREATE  VIEW `v_project_user_not_in_card`  AS SELECT `cards`.`id` AS `task_card_id`, `project_user`.`user_id` AS `user_id` FROM (((`task_cards` `cards` join `task_columns` `columns` on(`cards`.`task_column_id` = `columns`.`id`)) left join `v_active_project_user_profils` `project_user` on(`columns`.`project_id` = `project_user`.`project_id`)) left join `v_active_task_card_members` `card_members` on(`cards`.`id` = `card_members`.`task_card_id` and `card_members`.`user_id` = `project_user`.`user_id`)) WHERE `card_members`.`task_card_id` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_project_user_not_in_card_lib`
--
DROP TABLE IF EXISTS `v_project_user_not_in_card_lib`;

CREATE  VIEW `v_project_user_not_in_card_lib`  AS SELECT `v`.`task_card_id` AS `task_card_id`, `u`.`id` AS `user_id`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`mail` AS `mail` FROM (`v_project_user_not_in_card` `v` join `users` `u` on(`v`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_suppliers_active`
--
DROP TABLE IF EXISTS `v_suppliers_active`;

CREATE  VIEW `v_suppliers_active`  AS SELECT `suppliers`.`id` AS `id`, `suppliers`.`name` AS `name`, `suppliers`.`contact` AS `contact`, `suppliers`.`opening_time` AS `opening_time`, `suppliers`.`location` AS `location`, `suppliers`.`project_id` AS `project_id`, `suppliers`.`deleted_at` AS `deleted_at` FROM `suppliers` WHERE `suppliers`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_suppliers_with_json_products`
--
DROP TABLE IF EXISTS `v_suppliers_with_json_products`;

CREATE  VIEW `v_suppliers_with_json_products`  AS SELECT `s`.`id` AS `id`, `s`.`name` AS `name`, `s`.`contact` AS `contact`, `s`.`opening_time` AS `opening_time`, `s`.`location` AS `location`, `s`.`project_id` AS `project_id`, `s`.`deleted_at` AS `deleted_at`, CASE WHEN count(`p`.`id`) = 0 THEN json_array() ELSE json_arrayagg(json_object('id',`p`.`id`,'name',`p`.`name`,'unit_price',`sp`.`unit_price`,'description',`sp`.`description`,'notices',`sp`.`notices`)) END AS `products` FROM ((`suppliers` `s` left join `v_supplier_products_active` `sp` on(`sp`.`supplier_id` = `s`.`id`)) left join `products` `p` on(`sp`.`product_id` = `p`.`id`)) GROUP BY `s`.`id`, `s`.`name`, `s`.`contact`, `s`.`opening_time`, `s`.`location`, `s`.`project_id`, `s`.`deleted_at` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_suppliers_with_products`
--
DROP TABLE IF EXISTS `v_suppliers_with_products`;

CREATE  VIEW `v_suppliers_with_products`  AS SELECT `va`.`product_id` AS `product_id`, `vs`.`id` AS `id`, `vs`.`name` AS `name`, `vs`.`contact` AS `contact`, `vs`.`opening_time` AS `opening_time`, `vs`.`location` AS `location`, `vs`.`project_id` AS `project_id`, `vs`.`deleted_at` AS `deleted_at`, `vs`.`products` AS `products` FROM (`v_supplier_products_active` `va` join `v_suppliers_with_json_products` `vs` on(`va`.`supplier_id` = `vs`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_supplier_products_active`
--
DROP TABLE IF EXISTS `v_supplier_products_active`;

CREATE  VIEW `v_supplier_products_active`  AS SELECT `supplier_products`.`id` AS `id`, `supplier_products`.`supplier_id` AS `supplier_id`, `supplier_products`.`product_id` AS `product_id`, `supplier_products`.`description` AS `description`, `supplier_products`.`unit_price` AS `unit_price`, `supplier_products`.`notices` AS `notices`, `supplier_products`.`deleted_at` AS `deleted_at` FROM `supplier_products` WHERE `supplier_products`.`deleted_at` is null ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_cards_global_info`
--
DROP TABLE IF EXISTS `v_task_cards_global_info`;

CREATE  VIEW `v_task_cards_global_info`  AS SELECT `card`.`id` AS `id`, `card`.`name` AS `name`, `card`.`task_column_id` AS `task_column_id`, `card`.`description` AS `description`, `card`.`position` AS `position`, `card`.`due_datetime` AS `due_datetime`, `card`.`done` AS `done`, coalesce(`comments`.`nb_comment`,0) AS `nb_comment`, coalesce(`attachments`.`nb_attachment`,0) AS `nb_attachment` FROM ((`v_active_task_cards` `card` left join (select `v_active_task_card_attachments`.`task_card_id` AS `task_card_id`,count(`v_active_task_card_attachments`.`id`) AS `nb_attachment` from `v_active_task_card_attachments` group by `v_active_task_card_attachments`.`task_card_id`) `attachments` on(`card`.`id` = `attachments`.`task_card_id`)) left join (select `v_active_task_card_comments`.`task_card_id` AS `task_card_id`,count(`v_active_task_card_comments`.`id`) AS `nb_comment` from `v_active_task_card_comments` group by `v_active_task_card_comments`.`task_card_id`) `comments` on(`card`.`id` = `comments`.`task_card_id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_cards_lib`
--
DROP TABLE IF EXISTS `v_task_cards_lib`;

CREATE  VIEW `v_task_cards_lib`  AS SELECT `card`.`id` AS `id`, `card`.`task_column_id` AS `task_column_id`, `card`.`name` AS `name`, `card`.`position` AS `position`, `card`.`start_date` AS `start_date`, `card`.`due_datetime` AS `due_datetime`, `card`.`done` AS `done`, `card`.`description` AS `description`, `card`.`deleted_at` AS `deleted_at`, `col`.`title` AS `column_title` FROM (`task_cards` `card` join `task_columns` `col` on(`card`.`task_column_id` = `col`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_card_attachments_lib`
--
DROP TABLE IF EXISTS `v_task_card_attachments_lib`;

CREATE  VIEW `v_task_card_attachments_lib`  AS SELECT `attachments`.`id` AS `id`, `attachments`.`task_card_id` AS `task_card_id`, `attachments`.`user_id` AS `user_id`, `attachments`.`deleted_at` AS `deleted_at`, `attachments`.`attachment` AS `attachment`, `attachments`.`filename` AS `filename`, `attachments`.`send_at` AS `send_at`, `u`.`first_name` AS `user_first_name`, `u`.`last_name` AS `user_last_name` FROM (`task_card_attachments` `attachments` join `users` `u` on(`attachments`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_card_comments_lib`
--
DROP TABLE IF EXISTS `v_task_card_comments_lib`;

CREATE  VIEW `v_task_card_comments_lib`  AS SELECT `comment`.`id` AS `id`, `comment`.`user_id` AS `user_id`, `comment`.`comment` AS `comment`, `comment`.`task_card_id` AS `task_card_id`, `comment`.`deleted_at` AS `deleted_at`, `comment`.`send_at` AS `send_at`, `u`.`first_name` AS `user_first_name`, `u`.`last_name` AS `user_last_name` FROM (`task_card_comments` `comment` join `users` `u` on(`comment`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_card_comment_lib`
--
DROP TABLE IF EXISTS `v_task_card_comment_lib`;

CREATE  VIEW `v_task_card_comment_lib`  AS SELECT `comment`.`id` AS `id`, `comment`.`user_id` AS `user_id`, `comment`.`comment` AS `comment`, `comment`.`task_card_id` AS `task_card_id`, `u`.`first_name` AS `user_first_name`, `u`.`last_name` AS `user_last_name` FROM (`task_card_comments` `comment` join `users` `u` on(`comment`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_card_full_info`
--
DROP TABLE IF EXISTS `v_task_card_full_info`;

CREATE  VIEW `v_task_card_full_info`  AS SELECT `card`.`id` AS `id`, `card`.`task_column_id` AS `task_column_id`, `c`.`title` AS `column_title`, `card`.`name` AS `name`, `card`.`start_date` AS `start_date`, `card`.`due_datetime` AS `due_datetime`, `card`.`description` AS `description`, coalesce(`comments`.`comments`,json_array()) AS `comments`, coalesce(`attachments`.`attachments`,json_array()) AS `attachments` FROM (((`task_cards` `card` join `task_columns` `c` on(`card`.`task_column_id` = `c`.`id`)) left join (select `v_task_card_comments_lib`.`task_card_id` AS `task_card_id`,json_arrayagg(json_object('id',`v_task_card_comments_lib`.`id`,'comment',`v_task_card_comments_lib`.`comment`,'send_at',`v_task_card_comments_lib`.`send_at`,'user_id',`v_task_card_comments_lib`.`user_id`,'user_first_name',`v_task_card_comments_lib`.`user_first_name`,'user_last_name',`v_task_card_comments_lib`.`user_last_name`)) AS `comments` from `v_task_card_comments_lib` group by `v_task_card_comments_lib`.`task_card_id`) `comments` on(`card`.`id` = `comments`.`task_card_id`)) left join (select `v_task_card_attachments_lib`.`task_card_id` AS `task_card_id`,json_arrayagg(json_object('id',`v_task_card_attachments_lib`.`id`,'filename',`v_task_card_attachments_lib`.`filename`,'attachment',`v_task_card_attachments_lib`.`attachment`,'send_at',`v_task_card_attachments_lib`.`send_at`,'user_id',`v_task_card_attachments_lib`.`user_id`,'user_first_name',`v_task_card_attachments_lib`.`user_first_name`,'user_last_name',`v_task_card_attachments_lib`.`user_last_name`)) AS `attachments` from `v_task_card_attachments_lib` group by `v_task_card_attachments_lib`.`task_card_id`) `attachments` on(`card`.`id` = `attachments`.`task_card_id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_card_members_lib`
--
DROP TABLE IF EXISTS `v_task_card_members_lib`;

CREATE  VIEW `v_task_card_members_lib`  AS SELECT `u`.`id` AS `user_id`, `c`.`task_card_id` AS `task_card_id`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`mail` AS `mail`, `u`.`fcm_token` AS `fcm_token` FROM (`v_active_task_card_members` `c` join `users` `u` on(`c`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_columns_global_info`
--
DROP TABLE IF EXISTS `v_task_columns_global_info`;

CREATE  VIEW `v_task_columns_global_info`  AS SELECT `col`.`id` AS `id`, `col`.`project_id` AS `project_id`, `col`.`title` AS `title`, `col`.`position` AS `position`, CASE WHEN count(`card`.`id`) = 0 THEN json_array() ELSE json_arrayagg(json_object('id',`card`.`id`,'name',`card`.`name`,'task_column_id',`col`.`id`,'description',`card`.`description`,'nb_comment',`card`.`nb_comment`,'nb_attachment',`card`.`nb_attachment`,'position',`card`.`position`,'due_datetime',`card`.`due_datetime`,'done',`card`.`done`)) END AS `cards` FROM (`v_active_task_columns` `col` left join `v_task_cards_global_info` `card` on(`col`.`id` = `card`.`task_column_id`)) GROUP BY `col`.`id`, `col`.`project_id`, `col`.`title`, `col`.`position` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_task_column_with_nb_cards`
--
DROP TABLE IF EXISTS `v_task_column_with_nb_cards`;

CREATE  VIEW `v_task_column_with_nb_cards`  AS SELECT `col`.`id` AS `id`, `col`.`project_id` AS `project_id`, `col`.`title` AS `title`, `col`.`position` AS `position`, count(`card`.`id`) AS `nb_card` FROM (`v_active_task_columns` `col` left join `v_active_task_cards` `card` on(`col`.`id` = `card`.`task_column_id`)) GROUP BY `col`.`id`, `col`.`project_id`, `col`.`title`, `col`.`position` ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_users_with_profil_in_project`
--
DROP TABLE IF EXISTS `v_users_with_profil_in_project`;

CREATE  VIEW `v_users_with_profil_in_project`  AS SELECT `u`.`id` AS `id`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`mail` AS `mail`, `u`.`contact` AS `contact`, `u`.`password` AS `password`, `p`.`id` AS `profil_id`, `p`.`name` AS `profil`, `pup`.`project_id` AS `project_id` FROM ((`project_user_profils` `pup` join `profils` `p` on(`pup`.`profil_id` = `p`.`id`)) join `users` `u` on(`pup`.`user_id` = `u`.`id`)) ;

-- --------------------------------------------------------

--
-- Structure de la vue `v_users_with_roles`
--
DROP TABLE IF EXISTS `v_users_with_roles`;

CREATE  VIEW `v_users_with_roles`  AS SELECT `u`.`id` AS `id`, `u`.`first_name` AS `first_name`, `u`.`last_name` AS `last_name`, `u`.`mail` AS `mail`, `u`.`contact` AS `contact`, `u`.`password` AS `password`, `p`.`project_id` AS `project_id`, `pr`.`id` AS `profil_id`, `pr`.`name` AS `profil`, CASE WHEN count(`p`.`project_id`) = 0 THEN json_array() ELSE json_arrayagg(json_object('id',`r`.`id`,'name',`r`.`name`)) END AS `roles` FROM ((((`users` `u` left join `v_active_project_user_roles` `p` on(`p`.`user_id` = `u`.`id`)) left join `roles` `r` on(`p`.`role_id` = `r`.`id`)) join `v_active_project_user_profils` `v` on(`v`.`user_id` = `u`.`id` and `p`.`project_id` = `v`.`project_id`)) join `profils` `pr` on(`v`.`profil_id` = `pr`.`id`)) GROUP BY `u`.`id`, `u`.`first_name`, `u`.`last_name`, `u`.`mail`, `u`.`contact`, `u`.`password`, `p`.`project_id`, `pr`.`id`, `pr`.`name` ;

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `cash_movements`
--
ALTER TABLE `cash_movements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cash_movements_cash_register_id_index` (`cash_register_id`),
  ADD KEY `cash_movements_cash_movement_type_id_index` (`cash_movement_type_id`),
  ADD KEY `cash_movements_project_id_index` (`project_id`),
  ADD KEY `cash_movements_supplier_id_index` (`supplier_id`),
  ADD KEY `cash_movements_member_id_index` (`member_id`);

--
-- Index pour la table `cash_movement_types`
--
ALTER TABLE `cash_movement_types`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_cash_movement_types_projects` (`project_id`);

--
-- Index pour la table `cash_registers`
--
ALTER TABLE `cash_registers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `cash_registers_name_project_id_unique` (`name`,`project_id`),
  ADD KEY `cash_registers_created_by_foreign` (`created_by`);

--
-- Index pour la table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `offers`
--
ALTER TABLE `offers`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `offer_details`
--
ALTER TABLE `offer_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `offer_details_offer_id_foreign` (`offer_id`);

--
-- Index pour la table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `orders_member_id_foreign` (`member_id`),
  ADD KEY `orders_project_id_foreign` (`project_id`);

--
-- Index pour la table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `password_resets_user_id_index` (`user_id`);

--
-- Index pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Index pour la table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `products_project_id_foreign` (`project_id`);

--
-- Index pour la table `profils`
--
ALTER TABLE `profils`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `projects`
--
ALTER TABLE `projects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `projects_catalogue_name_unique` (`catalogue_name`),
  ADD KEY `fk_projects_clients` (`client_id`),
  ADD KEY `fk_projects_project_types` (`project_type_id`),
  ADD KEY `projects_remuneration_type_id_foreign` (`remuneration_type_id`);

--
-- Index pour la table `project_types`
--
ALTER TABLE `project_types`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `project_user_profils`
--
ALTER TABLE `project_user_profils`
  ADD PRIMARY KEY (`user_id`,`project_id`),
  ADD KEY `fk_project_user_profils_profils` (`profil_id`),
  ADD KEY `fk_project_user_profils_projects` (`project_id`);

--
-- Index pour la table `project_user_roles`
--
ALTER TABLE `project_user_roles`
  ADD PRIMARY KEY (`project_id`,`user_id`,`role_id`),
  ADD KEY `project_user_roles_role_id_index` (`role_id`),
  ADD KEY `project_user_roles_user_id_index` (`user_id`);

--
-- Index pour la table `remunerations`
--
ALTER TABLE `remunerations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `remunerations_user_id_foreign` (`user_id`);

--
-- Index pour la table `remunerations_fixes`
--
ALTER TABLE `remunerations_fixes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `remunerations_fixes_user_id_project_id_year_month_unique` (`user_id`,`project_id`,`year`,`month`),
  ADD KEY `remunerations_fixes_project_id_foreign` (`project_id`),
  ADD KEY `remunerations_fixes_cash_movement_id_foreign` (`cash_movement_id`);

--
-- Index pour la table `remuneration_type`
--
ALTER TABLE `remuneration_type`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `salaire_fixes`
--
ALTER TABLE `salaire_fixes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `salaire_fixes_user_id_foreign` (`user_id`),
  ADD KEY `salaire_fixes_project_id_user_id_index` (`project_id`,`user_id`);

--
-- Index pour la table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD KEY `students_project_id_foreign` (`project_id`);

--
-- Index pour la table `student_training`
--
ALTER TABLE `student_training`
  ADD PRIMARY KEY (`student_id`,`training_id`),
  ADD KEY `student_training_student_id_index` (`student_id`),
  ADD KEY `student_training_training_id_index` (`training_id`),
  ADD KEY `student_training_deleted_at_index` (`deleted_at`);

--
-- Index pour la table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `suppliers_project_id_foreign` (`project_id`);

--
-- Index pour la table `supplier_products`
--
ALTER TABLE `supplier_products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `supplier_products_product_id_index` (`product_id`),
  ADD KEY `supplier_products_supplier_id_foreign` (`supplier_id`);

--
-- Index pour la table `task_cards`
--
ALTER TABLE `task_cards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_task_cards_task_columns` (`task_column_id`);

--
-- Index pour la table `task_card_attachments`
--
ALTER TABLE `task_card_attachments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_task_card_attachments_task_cards` (`task_card_id`),
  ADD KEY `fk_task_card_attachments_users` (`user_id`);

--
-- Index pour la table `task_card_comments`
--
ALTER TABLE `task_card_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_task_comments_users` (`user_id`),
  ADD KEY `fk_task_comments_task_cards` (`task_card_id`);

--
-- Index pour la table `task_card_members`
--
ALTER TABLE `task_card_members`
  ADD PRIMARY KEY (`task_card_id`,`user_id`),
  ADD KEY `fk_task_card_members_users` (`user_id`);

--
-- Index pour la table `task_card_responsible_members`
--
ALTER TABLE `task_card_responsible_members`
  ADD PRIMARY KEY (`task_card_id`,`user_id`,`task_column_id`),
  ADD KEY `task_card_responsible_members_task_column_id_foreign` (`task_column_id`),
  ADD KEY `fk_task_card_responsible_members_users` (`user_id`);

--
-- Index pour la table `task_columns`
--
ALTER TABLE `task_columns`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_task_columns_projects` (`project_id`);

--
-- Index pour la table `trainer_training`
--
ALTER TABLE `trainer_training`
  ADD PRIMARY KEY (`user_id`,`training_id`),
  ADD KEY `trainer_training_user_id_index` (`user_id`),
  ADD KEY `trainer_training_training_id_index` (`training_id`),
  ADD KEY `trainer_training_deleted_at_index` (`deleted_at`);

--
-- Index pour la table `training`
--
ALTER TABLE `training`
  ADD PRIMARY KEY (`id`),
  ADD KEY `training_training_type_id_foreign` (`training_type_id`),
  ADD KEY `training_project_id_training_type_id_index` (`project_id`,`training_type_id`);

--
-- Index pour la table `training_types`
--
ALTER TABLE `training_types`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_mail_unique` (`mail`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `cash_movements`
--
ALTER TABLE `cash_movements`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=460;

--
-- AUTO_INCREMENT pour la table `cash_movement_types`
--
ALTER TABLE `cash_movement_types`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `cash_registers`
--
ALTER TABLE `cash_registers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=90;

--
-- AUTO_INCREMENT pour la table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `offers`
--
ALTER TABLE `offers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `offer_details`
--
ALTER TABLE `offer_details`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT pour la table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `password_resets`
--
ALTER TABLE `password_resets`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT pour la table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT pour la table `products`
--
ALTER TABLE `products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `profils`
--
ALTER TABLE `profils`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT pour la table `projects`
--
ALTER TABLE `projects`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=27;

--
-- AUTO_INCREMENT pour la table `project_types`
--
ALTER TABLE `project_types`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `remunerations`
--
ALTER TABLE `remunerations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `remunerations_fixes`
--
ALTER TABLE `remunerations_fixes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `remuneration_type`
--
ALTER TABLE `remuneration_type`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `salaire_fixes`
--
ALTER TABLE `salaire_fixes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `students`
--
ALTER TABLE `students`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT pour la table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT pour la table `supplier_products`
--
ALTER TABLE `supplier_products`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT pour la table `task_cards`
--
ALTER TABLE `task_cards`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT pour la table `task_card_attachments`
--
ALTER TABLE `task_card_attachments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT pour la table `task_card_comments`
--
ALTER TABLE `task_card_comments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `task_columns`
--
ALTER TABLE `task_columns`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT pour la table `training`
--
ALTER TABLE `training`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `training_types`
--
ALTER TABLE `training_types`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `cash_movements`
--
ALTER TABLE `cash_movements`
  ADD CONSTRAINT `cash_movements_cash_movement_type_id_foreign` FOREIGN KEY (`cash_movement_type_id`) REFERENCES `cash_movement_types` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `cash_movements_cash_register_id_foreign` FOREIGN KEY (`cash_register_id`) REFERENCES `cash_registers` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `cash_movements_member_id_foreign` FOREIGN KEY (`member_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `cash_movements_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `cash_movement_types`
--
ALTER TABLE `cash_movement_types`
  ADD CONSTRAINT `cash_movement_types_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `cash_registers`
--
ALTER TABLE `cash_registers`
  ADD CONSTRAINT `cash_registers_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `offer_details`
--
ALTER TABLE `offer_details`
  ADD CONSTRAINT `offer_details_offer_id_foreign` FOREIGN KEY (`offer_id`) REFERENCES `offers` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_member_id_foreign` FOREIGN KEY (`member_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `orders_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`);

--
-- Contraintes pour la table `projects`
--
ALTER TABLE `projects`
  ADD CONSTRAINT `projects_client_id_foreign` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `projects_project_type_id_foreign` FOREIGN KEY (`project_type_id`) REFERENCES `project_types` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `projects_remuneration_type_id_foreign` FOREIGN KEY (`remuneration_type_id`) REFERENCES `remuneration_type` (`id`);

--
-- Contraintes pour la table `project_user_profils`
--
ALTER TABLE `project_user_profils`
  ADD CONSTRAINT `fk_project_user_profils_profils` FOREIGN KEY (`profil_id`) REFERENCES `profils` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `fk_project_user_profils_projects` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `fk_project_user_profils_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `project_user_roles`
--
ALTER TABLE `project_user_roles`
  ADD CONSTRAINT `project_user_roles_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `project_user_roles_role_id_foreign` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `project_user_roles_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `remunerations`
--
ALTER TABLE `remunerations`
  ADD CONSTRAINT `remunerations_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `remunerations_fixes`
--
ALTER TABLE `remunerations_fixes`
  ADD CONSTRAINT `remunerations_fixes_cash_movement_id_foreign` FOREIGN KEY (`cash_movement_id`) REFERENCES `cash_movements` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `remunerations_fixes_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `remunerations_fixes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `salaire_fixes`
--
ALTER TABLE `salaire_fixes`
  ADD CONSTRAINT `salaire_fixes_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `salaire_fixes_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `students`
--
ALTER TABLE `students`
  ADD CONSTRAINT `students_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `student_training`
--
ALTER TABLE `student_training`
  ADD CONSTRAINT `student_training_student_id_foreign` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `student_training_training_id_foreign` FOREIGN KEY (`training_id`) REFERENCES `training` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `suppliers`
--
ALTER TABLE `suppliers`
  ADD CONSTRAINT `suppliers_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`);

--
-- Contraintes pour la table `supplier_products`
--
ALTER TABLE `supplier_products`
  ADD CONSTRAINT `supplier_products_product_id_foreign` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  ADD CONSTRAINT `supplier_products_supplier_id_foreign` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`);

--
-- Contraintes pour la table `task_cards`
--
ALTER TABLE `task_cards`
  ADD CONSTRAINT `task_cards_task_column_id_foreign` FOREIGN KEY (`task_column_id`) REFERENCES `task_columns` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `task_card_attachments`
--
ALTER TABLE `task_card_attachments`
  ADD CONSTRAINT `task_card_attachments_task_card_id_foreign` FOREIGN KEY (`task_card_id`) REFERENCES `task_cards` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `task_card_attachments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `task_card_comments`
--
ALTER TABLE `task_card_comments`
  ADD CONSTRAINT `task_card_comments_task_card_id_foreign` FOREIGN KEY (`task_card_id`) REFERENCES `task_cards` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `task_card_comments_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `task_card_members`
--
ALTER TABLE `task_card_members`
  ADD CONSTRAINT `task_card_members_task_card_id_foreign` FOREIGN KEY (`task_card_id`) REFERENCES `task_cards` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `task_card_members_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `task_card_responsible_members`
--
ALTER TABLE `task_card_responsible_members`
  ADD CONSTRAINT `task_card_responsible_members_task_card_id_foreign` FOREIGN KEY (`task_card_id`) REFERENCES `task_cards` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `task_card_responsible_members_task_column_id_foreign` FOREIGN KEY (`task_column_id`) REFERENCES `task_columns` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION,
  ADD CONSTRAINT `task_card_responsible_members_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `task_columns`
--
ALTER TABLE `task_columns`
  ADD CONSTRAINT `task_columns_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE NO ACTION ON UPDATE NO ACTION;

--
-- Contraintes pour la table `trainer_training`
--
ALTER TABLE `trainer_training`
  ADD CONSTRAINT `trainer_training_training_id_foreign` FOREIGN KEY (`training_id`) REFERENCES `training` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `trainer_training_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `training`
--
ALTER TABLE `training`
  ADD CONSTRAINT `training_project_id_foreign` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `training_training_type_id_foreign` FOREIGN KEY (`training_type_id`) REFERENCES `training_types` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
