
# VayuVision - System Architecture

## 1. Project Overview

VayuVision is an Air Quality Data Reliability and Practice-Time Intelligence Platform.

It helps campus cricket captains compare air quality readings across multiple practice grounds while considering monitoring station distance, reading freshness and data availability.

## 2. Core Problem

A nearby ground may have a recent AQI reading, while another ground may only have a distant or outdated reading.

Comparing AQI values without considering data reliability can produce misleading decisions.

VayuVision makes these limitations visible.

## 3. AWS Architecture

### Amazon EventBridge
Schedules periodic AQI data collection.

### AWS Lambda
Processes incoming readings and calculates:
- Distance between ground and monitoring station.
- Reading age.
- Data availability.
- Reliability classification.

### Amazon DynamoDB
Stores:
- Ground information.
- Monitoring station information.
- AQI readings.
- Observation timestamps.
- Calculated distance.
- Reliability classifications.

### AWS Amplify
Hosts the frontend dashboard.

## 4. Core Processing Workflow

1. EventBridge triggers the scheduled process.
2. Lambda retrieves available AQI readings.
3. Lambda identifies relevant monitoring stations.
4. The system calculates station-to-ground distance.
5. Reading freshness is evaluated.
6. Data availability is checked.
7. Reliability is classified.
8. Processed records are stored in DynamoDB.
9. The frontend displays ground comparisons.

## 5. Reliability Classification

Initial classifications:

- HIGH: Nearby station with recent valid data.
- MEDIUM: Some limitations in distance or freshness.
- LOW: Distant or outdated data.
- UNAVAILABLE: No valid reading available.

Exact thresholds will be defined and tested during implementation.

## 6. Important Data Principles

- Never present an old reading as current.
- Never present a distant station reading as an exact ground-level measurement.
- Preserve the original observation timestamp.
- Display missing data clearly.
- Distinguish data confidence from actual air safety.

## 7. Technology Stack

- Python
- Amazon EventBridge
- AWS Lambda
- Amazon DynamoDB
- AWS Amplify
- Git and GitHub

## 8. Current Development Status

Architecture planning in progress.
