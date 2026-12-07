FROM docker.elastic.co/kibana/kibana:9.4.10

COPY ./plugins/elastalertKibanaPlugin-9.4.10.zip plugins/
RUN ./bin/kibana-plugin install file:////usr/share/kibana/plugins/elastalertKibanaPlugin-9.4.10.zip
