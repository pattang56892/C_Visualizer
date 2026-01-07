FROM ubuntu:22.04

# Avoid interactive prompts during build
ENV DEBIAN_FRONTEND=noninteractive

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    g++ \
    gdb \
    cmake \
    wget \
    tar \
    bzip2 \
    ca-certificates \
    libncurses5 \
    && rm -rf /var/lib/apt/lists/*

# Install Cling (C++ interpreter)
RUN wget https://root.cern/download/cling/cling_2020-11-05_ROOT-ubuntu2004.tar.bz2 \
    && tar -xjf cling_2020-11-05_ROOT-ubuntu2004.tar.bz2 -C /opt \
    && rm cling_2020-11-05_ROOT-ubuntu2004.tar.bz2 \
    && ln -s /opt/cling_2020-11-05_ROOT-ubuntu2004 /cling

# Add Cling to PATH
ENV PATH="/cling/bin:${PATH}"

# Copy requirements first for better caching
COPY requirements.txt .

# Install Python dependencies
RUN pip3 install --no-cache-dir -r requirements.txt

# Copy application code
COPY app/ ./app/

# Expose backend port
EXPOSE 53577

# Run Flask application
CMD ["python3", "-m", "app.main"]
